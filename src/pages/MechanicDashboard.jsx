import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, getStatusBadgeClass, getStatusLabel } from '../utils/formatters';
import { Wrench, CheckCircle, Clock, MapPin, Phone, AlertTriangle, FileCheck } from 'lucide-react';

export const MechanicDashboard = () => {
  const { services, updateServiceStatus, mechanics } = useData();
  const { currentUser } = useAuth();

  const [editingServiceId, setEditingServiceId] = useState(null);
  const [costInput, setCostInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedPhoneId, setCopiedPhoneId] = useState(null);

  // Get assigned services for this mechanic
  const assignedJobs = services.filter(s => s.mechanic_id === currentUser.id || s.mechanic_name === currentUser.name);
  const filteredJobs = assignedJobs.filter(j => statusFilter === 'all' || j.status.toLowerCase() === statusFilter.toLowerCase());

  const totalEarnings = assignedJobs
    .filter(j => j.status === 'completed')
    .reduce((sum, j) => sum + (Number(j.service_cost) || 0), 0);

  const handleUpdateJob = (serviceId, status) => {
    if (status === 'completed') {
      const cost = Number(costInput) || 120;
      const notes = notesInput || 'Repair completed successfully and tested.';
      updateServiceStatus(serviceId, 'completed', cost, notes);
      setEditingServiceId(null);
    } else {
      updateServiceStatus(serviceId, status);
    }
  };

  return (
    <div className="container fade-in" style={{ padding: '3rem 1.5rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="badge badge-assigned" style={{ marginBottom: '0.5rem' }}>
            <Wrench size={14} /> Certified Mechanic Workbench (ID: MECH-9948)
          </div>
          <h1 style={{ fontSize: '2.2rem' }}>
            Technician Dashboard: <span className="text-gradient">{currentUser.name}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Manage active service dispatches, log repair hours, and issue service completion invoices.
          </p>
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Current Status</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-available">● On Duty</span>
            <span className="badge badge-maintenance" style={{ fontSize: '0.72rem' }}>● Emergency Ready</span>
            <span className="badge badge-confirmed" style={{ fontSize: '0.72rem' }}>● Diagnostic Active</span>
            <span className="badge badge-assigned" style={{ fontSize: '0.72rem' }}>● 24/7 On-Call Shift</span>
            <span className="badge badge-available" style={{ fontSize: '0.72rem' }}>● 100% SLA Score</span>
            <span className="badge badge-confirmed" style={{ fontSize: '0.72rem' }}>● Zone: Metro Central</span>
            <span className="badge badge-pending" style={{ fontSize: '0.72rem' }} title="Verified diagnostic tools and safety equipment calibrated">🛠 Tools Calibrated</span>
            <span className="badge badge-available" style={{ fontSize: '0.72rem' }} title="OEM spare parts and battery kits stocked for mobile van">📦 Spare Parts Stocked</span>
            <span className="badge badge-assigned" style={{ fontSize: '0.72rem' }} title="Active service ticket queue synchronized">📋 Active Job Queue</span>
          </div>
        </div>
      </div>

      {/* Jobs Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Assigned Dispatch Jobs</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{assignedJobs.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {assignedJobs.filter(j => j.status === 'assigned').length} pending pickup • 99.2% SLA
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>In Progress</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-amber)' }}>
            {assignedJobs.filter(j => j.status === 'in_progress').length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Jobs Completed</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>
            {assignedJobs.filter(j => j.status === 'completed').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', marginTop: '0.25rem' }}>
            Avg Turnaround: 45m
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Completed Revenue</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
            {formatINR(totalEarnings, false)}
          </div>
        </div>
      </div>

      {/* Service Tickets List */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Wrench size={20} color="var(--accent-amber)" /> Active Service Dispatches ({filteredJobs.length})
        </h2>

        <div style={{ display: 'flex', gap: '0.35rem', background: 'var(--bg-card)', padding: '0.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          {['all', 'assigned', 'in_progress', 'completed'].map(st => {
            const count = st === 'all' ? assignedJobs.length : assignedJobs.filter(j => j.status.toLowerCase() === st).length;
            return (
              <button
                key={st}
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-xs)',
                  border: 'none',
                  background: statusFilter === st ? 'var(--gradient-primary)' : 'transparent',
                  color: statusFilter === st ? '#ffffff' : 'var(--text-main)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                {st.replace('_', ' ')}
                <span style={{ fontSize: '0.68rem', padding: '0.05rem 0.35rem', borderRadius: '9999px', background: statusFilter === st ? 'rgba(255,255,255,0.22)' : 'var(--bg-secondary)', color: statusFilter === st ? '#ffffff' : 'var(--text-muted)' }}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 2rem', color: 'var(--text-muted)' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-amber)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
            <Wrench size={32} />
          </div>
          <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '0.4rem' }}>No Matching Service Dispatches</h3>
          <p style={{ maxWidth: '460px', margin: '0 auto 1.5rem auto', fontSize: '0.9rem' }}>
            You have zero repair tickets matching the selected status filter standard.
          </p>
          <span className="badge badge-assigned" style={{ fontSize: '0.8rem' }}>
            Tip: Switch filter pill to "all" to inspect your full workbench assignment list
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {filteredJobs.map(job => (
            <div key={job.id} className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.25rem' }}>Dispatch Ticket #{job.id} - {job.vehicle_model}</h3>
                    <span className={`badge ${getStatusBadgeClass(job.status)}`}>{getStatusLabel(job.status)}</span>
                    {job.status === 'in_progress' && <span className="badge badge-assigned" style={{ fontSize: '0.72rem' }}>● Repair Active</span>}
                    {job.is_emergency && <span className="badge badge-maintenance">EMERGENCY DISPATCH</span>}
                    <span className="badge badge-available" style={{ fontSize: '0.72rem' }}>⏱ Target Arrival: &lt; 20m</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '0.5rem' }}>
                    <strong>Problem:</strong> {job.problem_description}
                  </p>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14} color="var(--accent-rose)" /> {job.service_location}</span>
                    <span 
                      onClick={() => {
                        if (job.user_phone) {
                          navigator.clipboard.writeText(job.user_phone);
                          setCopiedPhoneId(job.id);
                          setTimeout(() => setCopiedPhoneId(null), 2000);
                        }
                      }}
                      title="Click to copy customer phone number"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', userSelect: 'none' }}
                    >
                      <Phone size={14} color="var(--accent-cyan)" /> 
                      <span style={{ textDecoration: 'underline dotted' }}>{job.user_name} ({job.user_phone})</span>
                      {copiedPhoneId === job.id && <span style={{ color: 'var(--accent-emerald)', fontWeight: 700, fontSize: '0.72rem' }}>✓ Copied</span>}
                    </span>
                  </div>
                </div>

                {/* Status Action buttons */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {job.status === 'assigned' && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleUpdateJob(job.id, 'in_progress')}>
                      Start Repair (In Progress)
                    </button>
                  )}

                  {job.status === 'in_progress' && (
                    <button 
                      className="btn btn-primary btn-sm" 
                      style={{ background: 'var(--accent-emerald)' }}
                      onClick={() => {
                        setEditingServiceId(job.id);
                        setCostInput(job.service_cost || '120');
                        setNotesInput(job.completion_notes || '');
                      }}
                    >
                      <CheckCircle size={14} /> Mark Job Completed
                    </button>
                  )}
                </div>
              </div>

              {/* Completion Notes Editor */}
              {editingServiceId === job.id && (
                <div style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-highlight)', borderRadius: 'var(--radius-sm)', padding: '1.25rem', marginTop: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.85rem' }}>Log Repair Summary & Service Fee</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Service Charge (₹)</label>
                      <input 
                        type="number" 
                        className="form-control"
                        value={costInput}
                        onChange={(e) => setCostInput(e.target.value)}
                        placeholder="120.00"
                        required
                      />
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Mechanic Diagnostics & Notes</label>
                      <input 
                        type="text" 
                        className="form-control"
                        value={notesInput}
                        onChange={(e) => setNotesInput(e.target.value)}
                        placeholder="Replaced worn components, refilled fluids, tested engine..."
                        required
                      />
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                        {['Battery Replacement', 'Brake Pad Servicing', 'Coolant Refill', 'Tire Calibrated', 'Sensor Reset'].map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setNotesInput(prev => prev ? `${prev}, ${tag}` : tag)}
                            style={{
                              background: 'var(--bg-secondary)',
                              border: '1px solid var(--border-color)',
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                              padding: '0.15rem 0.45rem',
                              color: 'var(--text-muted)',
                              cursor: 'pointer'
                            }}
                          >
                            + {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditingServiceId(null)}>
                      Cancel
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => handleUpdateJob(job.id, 'completed')}>
                      Save & Issue Invoice
                    </button>
                  </div>
                </div>
              )}

              {job.status === 'completed' && job.completion_notes && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--accent-emerald)' }}>
                  <strong>✓ Mechanic Notes:</strong> {job.completion_notes} ({formatINR(job.service_cost)})
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
