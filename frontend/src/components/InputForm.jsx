import React, { useState } from 'react';

function InputForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    current_location: '',
    pickup_location: '',
    dropoff_location: '',
    cycle_hours: 0
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="form-container">
      <h2>Trip Details</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Current Location</label>
          <input
            name="current_location"
            placeholder="e.g. San Francisco, CA"
            value={formData.current_location}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label>Pickup Location</label>
          <input
            name="pickup_location"
            placeholder="e.g. Los Angeles, CA"
            value={formData.pickup_location}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Dropoff Location</label>
          <input
            name="dropoff_location"
            placeholder="e.g. Seattle, WA"
            value={formData.dropoff_location}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Current Cycle Used (Hrs)</label>
          <input
            name="cycle_hours"
            type="number"
            min="0"
            step="0.5"
            value={formData.cycle_hours}
            onChange={handleChange}
          />
        </div>
        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'Calculating...' : 'Generate Route & Logs'}
        </button>
      </form>
    </div>
  );
}

export default InputForm;
