import math

class HOSCalculator:
    MAX_DRIVING_HOURS_PER_DAY = 11.0
    MAX_ON_DUTY_HOURS_PER_DAY = 14.0
    BREAK_REQUIRED_AFTER_DRIVING = 8.0  # Needs 0.5 hour break
    OFF_DUTY_SHIFT_RESET = 10.0
    CYCLE_HOURS_LIMIT = 70.0 # 70 hours in 8 days
    CYCLE_RESET_HOURS = 34.0 # 34 hour restart
    
    PICKUP_TIME = 1.0
    DROPOFF_TIME = 1.0
    FUEL_STOP_MILES = 1000.0
    FUEL_STOP_TIME = 0.5  # 30 mins for fuel

    def __init__(self, current_cycle_hours):
        self.current_cycle_hours = current_cycle_hours

    def get_coordinate_at_ratio(self, coordinates, ratio):
        if not coordinates: return None
        ratio = max(0.0, min(1.0, ratio))
        idx = int(ratio * (len(coordinates) - 1))
        return {"lon": coordinates[idx][0], "lat": coordinates[idx][1]}

    def generate_log_schedule(self, total_driving_hours, total_distance_miles, coordinates=None):
        logs = []
        stop_locations = []
        day_number = 1
        
        current_day_driving = 0.0
        current_day_on_duty = 0.0
        continuous_driving = 0.0
        miles_since_last_fuel = 0.0
        
        total_distance_covered = 0.0
        
        cycle_on_duty_hours = self.current_cycle_hours
        
        avg_speed = total_distance_miles / total_driving_hours if total_driving_hours > 0 else 60.0

        events = []
        
        def push_event(event_type, duration, label):
            events.append({"type": event_type, "duration": duration, "label": label})
            
        def push_stop_location(label, duration_spent):
            if not coordinates or total_distance_miles <= 0:
                return
            ratio = total_distance_covered / total_distance_miles
            coord = self.get_coordinate_at_ratio(coordinates, ratio)
            if coord:
                stop_locations.append({
                    "label": label,
                    "lat": coord["lat"],
                    "lon": coord["lon"],
                    "duration": duration_spent,
                    "distance_covered": total_distance_covered
                })

        def reset_shift(hours=self.OFF_DUTY_SHIFT_RESET, label="10-Hour Shift Reset"):
            nonlocal current_day_driving, current_day_on_duty, continuous_driving, day_number, cycle_on_duty_hours, events
            
            # Pad the rest of the 24 hour day with OFF_DUTY so it looks like a real 24hr log
            total_current_time = sum(e["duration"] for e in events)
            if total_current_time < 24.0:
                push_event("OFF_DUTY", round(24.0 - total_current_time, 2), label)
                
            logs.append({"day": day_number, "events": list(events)})
            events.clear()
            day_number += 1
            current_day_driving = 0.0
            current_day_on_duty = 0.0
            continuous_driving = 0.0
            if hours >= self.CYCLE_RESET_HOURS:
                cycle_on_duty_hours = 0.0
            
            # Add sleep/shift reset to map
            push_stop_location(label, hours)

        def check_and_apply_breaks(is_fueling=False):
            nonlocal current_day_on_duty, continuous_driving, miles_since_last_fuel, cycle_on_duty_hours
            label = "Fuel Stop" if is_fueling else "30-Min Rest Break"
            duration = self.FUEL_STOP_TIME
            push_event("OFF_DUTY", duration, label)
            push_stop_location(label, duration)
            
            # 30 min breaks count against the continuous 14hr on-duty window
            current_day_on_duty += duration 
            continuous_driving = 0.0
            if is_fueling:
                miles_since_last_fuel = 0.0

        # Start with Pickup
        push_event("ON_DUTY", self.PICKUP_TIME, "Pickup Process")
        current_day_on_duty += self.PICKUP_TIME
        cycle_on_duty_hours += self.PICKUP_TIME

        remaining_driving = total_driving_hours

        while remaining_driving > 0.01:
            if cycle_on_duty_hours >= self.CYCLE_HOURS_LIMIT:
                reset_shift(self.CYCLE_RESET_HOURS, "34-Hour Cycle Restart")
                continue

            hours_to_fuel = (self.FUEL_STOP_MILES - miles_since_last_fuel) / avg_speed
            hours_to_break = self.BREAK_REQUIRED_AFTER_DRIVING - continuous_driving
            hours_to_11_limit = self.MAX_DRIVING_HOURS_PER_DAY - current_day_driving
            hours_to_14_limit = self.MAX_ON_DUTY_HOURS_PER_DAY - current_day_on_duty
            hours_to_70_limit = self.CYCLE_HOURS_LIMIT - cycle_on_duty_hours
            
            # The 24 hour artificial cap to split logs into nice days
            current_day_time = sum(e["duration"] for e in events)
            hours_to_midnight = 24.0 - current_day_time
            
            max_drive_segment = min(
                remaining_driving,
                hours_to_fuel,
                hours_to_break,
                hours_to_11_limit,
                hours_to_14_limit,
                hours_to_70_limit,
                hours_to_midnight
            )

            if max_drive_segment > 0:
                push_event("DRIVING", max_drive_segment, "Driving")
                remaining_driving -= max_drive_segment
                current_day_driving += max_drive_segment
                current_day_on_duty += max_drive_segment
                cycle_on_duty_hours += max_drive_segment
                continuous_driving += max_drive_segment
                segment_miles = max_drive_segment * avg_speed
                miles_since_last_fuel += segment_miles
                total_distance_covered += segment_miles

            if remaining_driving < 0.01:
                break

            # Check what limit we hit
            current_day_time = sum(e["duration"] for e in events)
            if round(current_day_time, 2) >= 24.0:
                # Push to next day
                logs.append({"day": day_number, "events": list(events)})
                events.clear()
                day_number += 1
            elif round(cycle_on_duty_hours, 2) >= self.CYCLE_HOURS_LIMIT:
                reset_shift(self.CYCLE_RESET_HOURS, "34-Hour Cycle Restart")
            elif round(current_day_driving, 2) >= self.MAX_DRIVING_HOURS_PER_DAY or round(current_day_on_duty, 2) >= self.MAX_ON_DUTY_HOURS_PER_DAY:
                reset_shift(self.OFF_DUTY_SHIFT_RESET, "10-Hour Shift Reset")
            elif miles_since_last_fuel >= self.FUEL_STOP_MILES:
                check_and_apply_breaks(is_fueling=True)
            elif round(continuous_driving, 2) >= self.BREAK_REQUIRED_AFTER_DRIVING:
                check_and_apply_breaks(is_fueling=False)

        # End with Dropoff 
        if cycle_on_duty_hours + self.DROPOFF_TIME > self.CYCLE_HOURS_LIMIT:
            reset_shift(self.CYCLE_RESET_HOURS, "34-Hour Cycle Restart")
        elif current_day_on_duty + self.DROPOFF_TIME > self.MAX_ON_DUTY_HOURS_PER_DAY:
            reset_shift(self.OFF_DUTY_SHIFT_RESET, "10-Hour Shift Reset")
            
        push_event("ON_DUTY", self.DROPOFF_TIME, "Dropoff Process")
        
        # Save the final log day, pad to 24 hr
        if events:
            total_current_time = sum(e["duration"] for e in events)
            if total_current_time < 24.0:
                push_event("OFF_DUTY", round(24.0 - total_current_time, 2), "Off Duty")
            logs.append({"day": day_number, "events": list(events)})

        return logs, stop_locations
