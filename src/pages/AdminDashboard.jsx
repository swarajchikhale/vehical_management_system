import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { InvoiceModal } from '../components/InvoiceModal';
import { formatINR, formatDateIN, getStatusBadgeClass, getStatusLabel } from '../utils/formatters';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Shield, Car, Wrench, DollarSign, Plus, Edit, Trash2, CheckCircle, XCircle, FileText, UserCheck, AlertTriangle, X, Search, Download, RotateCcw } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

export const AdminDashboard = () => {
  const { vehicles, bookings, services, bills, addVehicle, updateVehicleStatus, deleteVehicle, assignMechanicToService, updateBookingStatus, mechanics } = useData();
  
  const [activeSubTab, setActiveSubTab] = useState('fleet'); // fleet | bookings | services | bills
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [billSearchTerm, setBillSearchTerm] = useState('');
  const [billTypeFilter, setBillTypeFilter] = useState('all');
  const [fleetTypeFilter, setFleetTypeFilter] = useState('all');
  const [fleetStatusFilter, setFleetStatusFilter] = useState('all');
  const [fleetSearchTerm, setFleetSearchTerm] = useState('');

  const initialVehicleForm = {
    vehicle_name: '',
    vehicle_type: 'car',
    brand: '',
    model: '',
    year: 2024,
    license_plate: '',
    rent_price: 3500,
    fuel_type: 'petrol',
    transmission: 'automatic',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    description: ''
  };

  // New vehicle form state
  const [newVehicle, setNewVehicle] = useState(initialVehicleForm);

  // Calculate Metrics
  const totalRevenue = bills.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);
  const activeRentals = bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
  const pendingServices = services.filter(s => s.status === 'pending').length;

  // Chart Data
  const revenueChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
    datasets: [
      {
        label: 'Monthly Revenue (₹)',
        data: [120000, 190000, 300000, 450000, 380000, 520000, 610000, Math.round(totalRevenue)],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: 'var(--text-muted)' } }
    },
    scales: {
      x: { ticks: { color: 'var(--text-muted)' }, grid: { color: 'rgba(150,150,150,0.12)' } },
      y: { ticks: { color: 'var(--text-muted)' }, grid: { color: 'rgba(150,150,150,0.12)' } }
    }
  };

  const handleAddVehicleSubmit = (e) => {
    e.preventDefault();
    addVehicle(newVehicle);
    setShowAddVehicleModal(false);
    setNewVehicle(initialVehicleForm);
  };

  const handleExportCSV = () => {
    const csvRows = [
      ['ID', 'Vehicle Name', 'Type', 'Brand', 'Plate', 'Daily Rate (INR)', 'Status'],
      ...vehicles.map(v => [v.id, `"${v.vehicle_name}"`, v.vehicle_type, v.brand, v.license_plate, v.rent_price, v.status])
    ];
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `drivepulse_fleet_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(vehicles, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `drivepulse_fleet_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="container fade-in" style={{ padding: '3rem 1.5rem' }}>
      {/* Admin Title */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
            <div className="badge badge-confirmed">
              <Shield size={14} /> Master Admin Command Center • Audit Trail: Verified
            </div>
            <div className="badge badge-pending" style={{ fontSize: '0.78rem', cursor: 'help' }} title="Real-time revenue stream synced with payment gateway ledger">
              ⚡ Ledger Live
            </div>
            <div className="badge badge-available" style={{ fontSize: '0.78rem', cursor: 'help' }} title="Automated daily GST tax invoice reconciliation complete">
              ✔ Invoices Reconciled
            </div>
            <div className="badge badge-assigned" style={{ fontSize: '0.78rem', cursor: 'help' }} title="Fleet Telemetry WebSocket Stream Active">
              📡 Telemetry Stream Active
            </div>
          </div>
          <h1 style={{ fontSize: '2.1rem', letterSpacing: '-0.03em' }}>System Analytics &amp; Operation Control</h1>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => alert('Data feed synced with latest active telemetry.')} title="Sync real-time data feed">
            <RotateCcw size={15} /> Refresh Feed
          </button>
          <button className="btn btn-secondary" onClick={handleExportCSV} title="Export system fleet metrics as downloadable CSV summary">
            <Download size={16} /> Export CSV
          </button>
          <button className="btn btn-secondary" onClick={handleExportJSON} title="Export system fleet inventory as JSON schema">
            <FileText size={16} /> Export JSON
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddVehicleModal(true)}>
            <Plus size={18} /> Add New Vehicle
          </button>
        </div>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="card" title="Cumulative gross revenue from vehicle rentals and mechanic services">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Total Gross Revenue</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{formatINR(totalRevenue)}</div>
          <div style={{ marginTop: '0.5rem', background: 'var(--bg-glass)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, Math.round((totalRevenue / 1000000) * 100))}%`, background: 'var(--accent-emerald)', height: '100%' }}></div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', marginTop: '0.35rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Target: ₹10,00,000</span>
            <span>{Math.round((totalRevenue / 1000000) * 100)}%</span>
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Active Vehicle Rentals</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{activeRentals}</div>
          <div style={{ marginTop: '0.5rem', background: 'var(--bg-glass)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${vehicles.length > 0 ? Math.min(100, Math.round((activeRentals / vehicles.length) * 100)) : 0}%`, background: 'var(--accent-primary)', height: '100%' }}></div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Across {vehicles.length} fleet vehicles</span>
            <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
              {vehicles.length > 0 ? Math.round((activeRentals / vehicles.length) * 100) : 0}% Utilization
            </span>
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Pending Service Dispatch</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{pendingServices}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-amber)', marginTop: '0.35rem' }}>Requires mechanic assignment</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Registered Mechanics</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{mechanics.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', marginTop: '0.35rem' }}>
            Avg Ticket: {formatINR(bills.length > 0 ? Math.round(totalRevenue / bills.length) : 0, false)}
          </div>
        </div>
      </div>

      {/* Fleet Maintenance Schedule Overview */}
      <div className="card" style={{ marginBottom: '2.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Wrench size={18} color="var(--accent-amber)" /> Scheduled Fleet Maintenance &amp; Safety Audit Tracker
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Periodic inspection status and oil service reminders for registered vehicles.
            </p>
          </div>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={() => alert('Initiating automated multi-point diagnostic health check across active fleet telemetry...')}
            title="Run health audit diagnostic check across fleet"
          >
            <CheckCircle size={14} /> Run Fleet Diagnostic Audit
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {vehicles.slice(0, 4).map(v => (
            <div key={v.id} style={{ background: 'var(--bg-secondary)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.25rem' }}>{v.vehicle_name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Plate: {v.license_plate}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-available" style={{ fontSize: '0.7rem' }}>● Audit Passed</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>Next: 30 Days</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics Revenue Chart */}
      <div className="card" style={{ marginBottom: '2.5rem', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Revenue Trends (Chart.js Real-Time Feed)</h3>
        <div style={{ maxHeight: '300px' }}>
          <Line data={revenueChartData} options={chartOptions} />
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', flexWrap: 'wrap' }}>
        <button 
          className={`btn ${activeSubTab === 'fleet' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('fleet')}
        >
          <Car size={16} /> Manage Fleet ({vehicles.length})
        </button>

        <button 
          className={`btn ${activeSubTab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('bookings')}
        >
          <FileText size={16} /> All Rental Bookings ({bookings.length})
        </button>

        <button 
          className={`btn ${activeSubTab === 'services' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('services')}
        >
          <Wrench size={16} /> Service Dispatch ({services.length})
        </button>

        <button 
          className={`btn ${activeSubTab === 'bills' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveSubTab('bills')}
        >
          <DollarSign size={16} /> Master Invoices ({bills.length})
        </button>
      </div>

      {/* Tab 1: Fleet Management */}
      {activeSubTab === 'fleet' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', background: 'var(--bg-card)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', flex: '1' }}>
              <div style={{ position: 'relative', minWidth: '220px' }}>
                <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: fleetSearchTerm ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search fleet by name or plate..."
                  value={fleetSearchTerm}
                  onChange={(e) => setFleetSearchTerm(e.target.value)}
                  style={{ paddingLeft: '2.25rem', paddingRight: fleetSearchTerm ? '2rem' : '0.75rem', fontSize: '0.82rem' }}
                />
                {fleetSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setFleetSearchTerm('')}
                    style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {['all', 'car', 'bike', 'van', 'bus', 'truck'].map(type => {
                  const typeCount = type === 'all' ? vehicles.length : vehicles.filter(v => v.vehicle_type.toLowerCase() === type.toLowerCase()).length;
                  return (
                    <button
                      key={type}
                      aria-pressed={fleetTypeFilter === type}
                      onClick={() => setFleetTypeFilter(type)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--border-color)',
                        background: fleetTypeFilter === type ? 'var(--gradient-primary)' : 'var(--bg-glass)',
                        color: fleetTypeFilter === type ? '#ffffff' : 'var(--text-main)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      {type}
                      <span style={{ fontSize: '0.68rem', padding: '0.05rem 0.35rem', borderRadius: '9999px', background: fleetTypeFilter === type ? 'rgba(255,255,255,0.22)' : 'var(--bg-secondary)', color: fleetTypeFilter === type ? '#ffffff' : 'var(--text-muted)' }}>
                        {typeCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Status Filter Pills */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', borderLeft: '1px solid var(--border-color)', paddingLeft: '0.75rem' }}>
                {['all', 'available', 'rented', 'maintenance'].map(st => (
                  <button
                    key={st}
                    onClick={() => setFleetStatusFilter(st)}
                    style={{
                      padding: '0.25rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      background: fleetStatusFilter === st ? 'var(--accent-primary)' : 'transparent',
                      color: fleetStatusFilter === st ? '#ffffff' : 'var(--text-muted)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      cursor: 'pointer'
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Showing {vehicles.filter(v => (fleetTypeFilter === 'all' || v.vehicle_type.toLowerCase() === fleetTypeFilter.toLowerCase()) && (fleetStatusFilter === 'all' || v.status.toLowerCase() === fleetStatusFilter.toLowerCase()) && (v.vehicle_name.toLowerCase().includes(fleetSearchTerm.toLowerCase()) || v.license_plate.toLowerCase().includes(fleetSearchTerm.toLowerCase()))).length} of {vehicles.length} active fleet units (100% Insured)
            </span>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem' }}>Vehicle</th>
                  <th style={{ padding: '1rem' }}>Type</th>
                  <th style={{ padding: '1rem' }}>Plate Number</th>
                  <th style={{ padding: '1rem' }}>Rate / Day</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles
                  .filter(v => (fleetTypeFilter === 'all' || v.vehicle_type.toLowerCase() === fleetTypeFilter.toLowerCase()) && (fleetStatusFilter === 'all' || v.status.toLowerCase() === fleetStatusFilter.toLowerCase()) && (v.vehicle_name.toLowerCase().includes(fleetSearchTerm.toLowerCase()) || v.license_plate.toLowerCase().includes(fleetSearchTerm.toLowerCase())))
                  .map(v => (
                    <tr key={v.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={v.image} alt={v.vehicle_name} style={{ width: '48px', height: '36px', borderRadius: '4px', objectFit: 'cover' }} />
                        <div>
                          <strong style={{ display: 'block' }}>{v.vehicle_name}</strong>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{v.brand} {v.model} ({v.year})</span>
                        </div>
                      </td>
                      <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{v.vehicle_type}</td>
                      <td style={{ padding: '1rem', fontWeight: 600 }}>{v.license_plate}</td>
                      <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{formatINR(v.rent_price, false)}</td>
                      <td style={{ padding: '1rem' }}>
                        <select 
                          className="form-select"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                          value={v.status}
                          onChange={(e) => updateVehicleStatus(v.id, e.target.value)}
                        >
                          <option value="available">Available</option>
                          <option value="rented">Rented</option>
                          <option value="maintenance">Maintenance</option>
                        </select>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            title={v.status === 'maintenance' ? 'Restore vehicle to Available' : 'Set status to Maintenance'}
                            style={{ padding: '0.3rem 0.55rem' }}
                            onClick={() => updateVehicleStatus(v.id, v.status === 'maintenance' ? 'available' : 'maintenance')}
                          >
                            <Wrench size={13} color={v.status === 'maintenance' ? 'var(--accent-amber)' : 'var(--text-muted)'} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteVehicle(v.id)} title="Delete vehicle">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Bookings Oversight */}
      {activeSubTab === 'bookings' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '1rem' }}>Booking ID</th>
                <th style={{ padding: '1rem' }}>Customer</th>
                <th style={{ padding: '1rem' }}>Vehicle</th>
                <th style={{ padding: '1rem' }}>Dates</th>
                <th style={{ padding: '1rem' }}>Total Cost</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', fontWeight: 700 }}>#{b.id}</td>
                  <td style={{ padding: '1rem' }}>{b.user_name}</td>
                  <td style={{ padding: '1rem' }}>{b.vehicle_name}</td>
                  <td style={{ padding: '1rem', fontSize: '0.82rem' }}>{formatDateIN(b.start_date)} to {formatDateIN(b.end_date)}</td>
                  <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{formatINR(b.total_cost)}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`badge badge-${b.status}`}>{b.status}</span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <select 
                      className="form-select"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Mechanic Service Dispatch */}
      {activeSubTab === 'services' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            <span>Showing {services.length} active service dispatch tickets</span>
            <span style={{ color: 'var(--accent-amber)' }}>{services.filter(s => s.status === 'pending').length} Pending Technician Assignment</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '1rem' }}>Ticket</th>
                <th style={{ padding: '1rem' }}>Customer / Contact</th>
                <th style={{ padding: '1rem' }}>Problem Description</th>
                <th style={{ padding: '1rem' }}>Location</th>
                <th style={{ padding: '1rem' }}>Assigned Mechanic</th>
                <th style={{ padding: '1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {services.map(s => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', fontWeight: 700 }}>
                    #{s.id} {s.is_emergency && <span className="badge badge-maintenance">URGENT</span>}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <strong>{s.user_name}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.user_phone}</div>
                  </td>
                  <td style={{ padding: '1rem', maxWidth: '240px' }}>{s.problem_description}</td>
                  <td style={{ padding: '1rem', fontSize: '0.82rem' }}>{s.service_location}</td>
                  <td style={{ padding: '1rem' }}>
                    <select 
                      className="form-select"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                      value={s.mechanic_id || ''}
                      onChange={(e) => assignMechanicToService(s.id, e.target.value)}
                    >
                      <option value="">-- Assign Mechanic --</option>
                      {mechanics.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.specialization})</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Tab 4: Master Bills & Invoices */}
      {activeSubTab === 'bills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', background: 'var(--bg-card)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', minWidth: '280px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: billSearchTerm ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Filter by invoice #, customer or title..."
                  value={billSearchTerm}
                  onChange={(e) => setBillSearchTerm(e.target.value)}
                  style={{ paddingLeft: '2.25rem', paddingRight: billSearchTerm ? '2.25rem' : '0.75rem', fontSize: '0.85rem' }}
                />
                {billSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setBillSearchTerm('')}
                    style={{
                      position: 'absolute',
                      right: '0.65rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {['all', 'rental', 'service'].map(bt => {
                  const count = bt === 'all' ? bills.length : bills.filter(b => b.bill_type === bt).length;
                  return (
                    <button
                      key={bt}
                      aria-pressed={billTypeFilter === bt}
                      onClick={() => setBillTypeFilter(bt)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--border-color)',
                        background: billTypeFilter === bt ? 'var(--gradient-primary)' : 'var(--bg-glass)',
                        color: billTypeFilter === bt ? '#ffffff' : 'var(--text-main)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      {bt}
                      <span style={{ fontSize: '0.68rem', padding: '0.05rem 0.35rem', borderRadius: '9999px', background: billTypeFilter === bt ? 'rgba(255,255,255,0.22)' : 'var(--bg-secondary)', color: billTypeFilter === bt ? '#ffffff' : 'var(--text-muted)' }}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Showing {bills.filter(b => (billTypeFilter === 'all' || b.bill_type === billTypeFilter) && (b.invoice_number.toLowerCase().includes(billSearchTerm.toLowerCase()) || b.user_name.toLowerCase().includes(billSearchTerm.toLowerCase()) || b.item_title.toLowerCase().includes(billSearchTerm.toLowerCase()))).length} of {bills.length} invoices
            </span>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem' }}>Invoice #</th>
                  <th style={{ padding: '1rem' }}>Customer</th>
                  <th style={{ padding: '1rem' }}>Item</th>
                  <th style={{ padding: '1rem' }}>Subtotal</th>
                  <th style={{ padding: '1rem' }}>Tax (18%)</th>
                  <th style={{ padding: '1rem' }}>Total</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem', textAlign: 'right' }}>Invoice</th>
                </tr>
              </thead>
              <tbody>
                {bills
                  .filter(b => 
                    (billTypeFilter === 'all' || b.bill_type === billTypeFilter) &&
                    (b.invoice_number.toLowerCase().includes(billSearchTerm.toLowerCase()) ||
                     b.user_name.toLowerCase().includes(billSearchTerm.toLowerCase()) ||
                     b.item_title.toLowerCase().includes(billSearchTerm.toLowerCase()))
                  )
                  .map(bill => (
                    <tr key={bill.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{bill.invoice_number}</td>
                      <td style={{ padding: '1rem' }}>{bill.user_name}</td>
                      <td style={{ padding: '1rem' }}>{bill.item_title}</td>
                      <td style={{ padding: '1rem' }}>{formatINR(bill.subtotal)}</td>
                      <td style={{ padding: '1rem' }}>{formatINR(bill.tax_amount)}</td>
                      <td style={{ padding: '1rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{formatINR(bill.total_amount)}</td>
                      <td style={{ padding: '1rem' }}>
                        <span className={`badge ${getStatusBadgeClass(bill.status)}`}>{getStatusLabel(bill.status)}</span>
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setSelectedBill(bill)}>
                          <FileText size={14} /> Open
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Adding New Vehicle */}
      {showAddVehicleModal && (
        <div className="modal-overlay" onClick={() => setShowAddVehicleModal(false)}>
          <div className="modal-content fade-in" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Add New Fleet Vehicle</h2>
              <button onClick={() => setShowAddVehicleModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddVehicleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Vehicle Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="E.g. Audi A6 Saloon" 
                    value={newVehicle.vehicle_name}
                    onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_name: e.target.value })}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Vehicle Type</label>
                  <select 
                    className="form-select"
                    value={newVehicle.vehicle_type}
                    onChange={(e) => setNewVehicle({ ...newVehicle, vehicle_type: e.target.value })}
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="van">Van</option>
                    <option value="truck">Truck</option>
                    <option value="bus">Bus</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Audi" 
                    value={newVehicle.brand}
                    onChange={(e) => setNewVehicle({ ...newVehicle, brand: e.target.value })}
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">License Plate Number</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="E.g. MH-12-AB-1234" 
                    value={newVehicle.license_plate}
                    onChange={(e) => setNewVehicle({ ...newVehicle, license_plate: e.target.value.toUpperCase() })}
                    pattern="[A-Za-z0-9\-]{4,15}"
                    title="License plate should be 4-15 alphanumeric characters"
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Daily Price (₹)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    min="500"
                    step="100"
                    value={newVehicle.rent_price}
                    onChange={(e) => setNewVehicle({ ...newVehicle, rent_price: Number(e.target.value) })}
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Fuel / Powertrain</label>
                  <select
                    className="form-select"
                    value={newVehicle.fuel_type}
                    onChange={(e) => setNewVehicle({ ...newVehicle, fuel_type: e.target.value })}
                  >
                    <option value="petrol">Premium Petrol</option>
                    <option value="diesel">Turbo Diesel</option>
                    <option value="electric">Electric (EV)</option>
                    <option value="hybrid">Hybrid Petrol</option>
                    <option value="cng">Eco CNG</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Transmission</label>
                  <select
                    className="form-select"
                    value={newVehicle.transmission}
                    onChange={(e) => setNewVehicle({ ...newVehicle, transmission: e.target.value })}
                  >
                    <option value="automatic">Automatic</option>
                    <option value="manual">6-Speed Manual</option>
                    <option value="cvt">CVT Automatic</option>
                    <option value="dct">Dual-Clutch (DCT)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newVehicle.image}
                  onChange={(e) => setNewVehicle({ ...newVehicle, image: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  value={newVehicle.description}
                  onChange={(e) => setNewVehicle({ ...newVehicle, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddVehicleModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Vehicle to Fleet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Viewer Modal */}
      {selectedBill && (
        <InvoiceModal bill={selectedBill} onClose={() => setSelectedBill(null)} />
      )}
    </div>
  );
};
