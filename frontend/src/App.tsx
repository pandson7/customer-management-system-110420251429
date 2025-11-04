import React, { useState, useEffect } from 'react';
import { Customer, apiService, CreateCustomerRequest } from './services/api';
import './App.css';

function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<CreateCustomerRequest>({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getAllCustomers();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      loadCustomers();
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await apiService.searchCustomers(term);
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await apiService.createCustomer(formData);
      setIsCreating(false);
      setFormData({ name: '', email: '', phone: '', address: '' });
      loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create customer');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      setLoading(true);
      setError(null);
      const updated = await apiService.updateCustomer(selectedCustomer.customerId, formData);
      setSelectedCustomer(updated);
      setIsEditing(false);
      loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomer = async (customer: Customer) => {
    if (!window.confirm(`Are you sure you want to delete ${customer.name}?`)) return;

    try {
      setLoading(true);
      setError(null);
      await apiService.deleteCustomer(customer.customerId);
      setSelectedCustomer(null);
      loadCustomers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address
    });
    setIsEditing(true);
  };

  const startCreate = () => {
    setFormData({ name: '', email: '', phone: '', address: '' });
    setIsCreating(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setIsCreating(false);
    setFormData({ name: '', email: '', phone: '', address: '' });
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Customer Management System</h1>
      </header>

      <main className="main-content">
        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)}>×</button>
          </div>
        )}

        <div className="content-grid">
          <div className="customer-list-panel">
            <div className="panel-header">
              <h2>Customers</h2>
              <button onClick={startCreate} className="btn btn-primary">
                Add Customer
              </button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="search-input"
              />
            </div>

            {loading && <div className="loading">Loading...</div>}

            <div className="customer-list">
              {customers.map((customer) => (
                <div
                  key={customer.customerId}
                  className={`customer-card ${selectedCustomer?.customerId === customer.customerId ? 'selected' : ''}`}
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <h3>{customer.name}</h3>
                  <p>{customer.email}</p>
                  <p>{customer.phone}</p>
                </div>
              ))}
              {customers.length === 0 && !loading && (
                <div className="no-customers">No customers found</div>
              )}
            </div>
          </div>

          <div className="customer-detail-panel">
            {(isCreating || isEditing) && (
              <div className="customer-form">
                <h2>{isCreating ? 'Create Customer' : 'Edit Customer'}</h2>
                <form onSubmit={isCreating ? handleCreateCustomer : handleUpdateCustomer}>
                  <div className="form-group">
                    <label>Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Address *</label>
                    <textarea
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {isCreating ? 'Create' : 'Update'}
                    </button>
                    <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {selectedCustomer && !isEditing && !isCreating && (
              <div className="customer-detail">
                <h2>Customer Details</h2>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Name:</label>
                    <span>{selectedCustomer.name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{selectedCustomer.email}</span>
                  </div>
                  <div className="detail-item">
                    <label>Phone:</label>
                    <span>{selectedCustomer.phone}</span>
                  </div>
                  <div className="detail-item">
                    <label>Address:</label>
                    <span>{selectedCustomer.address}</span>
                  </div>
                  <div className="detail-item">
                    <label>Registration Date:</label>
                    <span>{new Date(selectedCustomer.registrationDate).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="detail-actions">
                  <button onClick={() => startEdit(selectedCustomer)} className="btn btn-primary">
                    Edit
                  </button>
                  <button onClick={() => handleDeleteCustomer(selectedCustomer)} className="btn btn-danger">
                    Delete
                  </button>
                </div>
              </div>
            )}

            {!selectedCustomer && !isCreating && (
              <div className="no-selection">
                <p>Select a customer to view details or create a new customer</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
