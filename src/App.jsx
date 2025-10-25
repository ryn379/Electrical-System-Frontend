import React, { useState, useEffect, useCallback } from 'react';
import CrudForm from './components/CrudForm';
import CrudTable from './components/CrudTable';

const API_URL = import.meta.env.VITE_API_URL;
function App() {
  const [activeTab, setActiveTab] = useState('customers');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [meters, setMeters] = useState([]);
  const [readings, setReadings] = useState([]);
  const [bills, setBills] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [custRes, metersRes, readingsRes, billRes] = await Promise.all([
        fetch(`${API_URL}/customers`),
        fetch(`${API_URL}/meters`),
        fetch(`${API_URL}/readings`),
        fetch(`${API_URL}/bills`),
      ]);

      if (!custRes.ok || !metersRes.ok || !readingsRes.ok || !billRes.ok) {
        throw new Error('Network response was not ok');
      }

      setCustomers(await custRes.json());
      setMeters(await metersRes.json());
      setReadings(await readingsRes.json());
      setBills(await billRes.json());
    } catch (err) {
      console.error('Failed to fetch data: ', err);
      setError(
        'Failed to load data. Please make sure the Flask API server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const clearForm = () => {
    setFormData({});
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    const formattedItem = { ...item };
    // Format dates for input[type=date]
    if (formattedItem.installation_date) {
      formattedItem.installation_date = formattedItem.installation_date
        .split('T')[0]
        .split(' ')[0]; // Handle different date formats
    }
    if (formattedItem.reading_date) {
      formattedItem.reading_date = formattedItem.reading_date
        .split('T')[0]
        .split(' ')[0];
    }
    if (formattedItem.billing_date) {
      formattedItem.billing_date = formattedItem.billing_date
        .split('T')[0]
        .split(' ')[0];
    }
    setFormData(formattedItem);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const endpoint = `${API_URL}/${activeTab}`;
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${endpoint}/${editingId}` : endpoint;

    const payload = { ...formData };

    if (activeTab === 'meters') {
      delete payload.customer_name;
    }
    if (activeTab === 'readings') {
      delete payload.meter_number;
    }
    if (activeTab === 'bills') {
      delete payload.customer_name;
    }

    try {
      setLoading(true);
      setError(null); // Clear previous errors
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload), // Send the corrected payload
      });

      if (!response.ok) {
        const errData = await response.json();
        // Set the specific error message from the server!
        throw new Error(errData.message || 'Failed to submit form');
      }

      clearForm();
      await fetchData();
    } catch (err) {
      console.error('Failed to submit', err);
      setError(`Failed to ${editingId ? 'update' : 'create'} entry: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (loading) return;
    // --- FIX: Replaced globalThis.confirm ---
    // window.confirm is more standard and reliable
    if (
      !window.confirm(
        'Are you sure you want to delete this item? This may also delete related items.'
      )
    )
      return;

    try {
      setLoading(true);
      setError(null); // Clear previous errors
      const response = await fetch(`${API_URL}/${activeTab}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to delete entry');
      }

      await fetchData();
    } catch (err) {
      console.error('Failed to delete:', err);
      setError(`Failed to delete entry: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const sections = {
    customers: {
      title: 'Customers',
      fields: [
        {
          name: 'customer_name',
          label: 'Customer Name',
          type: 'text',
          required: true,
        },
        { name: 'address', label: 'Address', type: 'text' },
        { name: 'phone', label: 'Phone', type: 'tel' },
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'customer_name', label: 'Name' },
        { key: 'address', label: 'Address' },
        { key: 'phone', label: 'Phone' },
      ],
      data: customers,
      relations: {},
    },
    meters: {
      title: 'Meters',
      fields: [
        {
          name: 'customer_id',
          label: 'Customer',
          type: 'select',
          dataSource: 'customers',
          required: true,
          labelKey: 'customer_name'
        },
        {
          name: 'meter_number',
          label: 'Meter Number',
          type: 'text',
          required: true,
        },
        {
          name: 'installation_date',
          label: 'Installation Date',
          type: 'date',
        },
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'customer_name', label: 'Customer' },
        { key: 'meter_number', label: 'Meter Number' },
        { key: 'installation_date', label: 'Installed On' },
      ],
      data: meters,
      relations: { customers: customers },
    },
    readings: {
      title: 'Readings',
      fields: [
        {
          name: 'meter_id',
          label: 'Meter',
          type: 'select',
          dataSource: 'meters',
          required: true,
          labelKey: 'meter_number'
        },
        {
          name: 'reading_date',
          label: 'Reading Date',
          type: 'date',
          required: true,
        },
        {
          name: 'units_consumed',
          label: 'Units Consumed',
          type: 'number',
          required: true,
        },
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'meter_number', label: 'Meter Number' },
        { key: 'reading_date', label: 'Reading Date' },
        { key: 'units_consumed', label: 'Units' },
      ],
      data: readings,
      relations: { meters: meters },
    },
    bills: {
      title: 'Bills',
      fields: [
        {
          name: 'customer_id',
          label: 'Customer',
          type: 'select',
          dataSource: 'customers',
          required: true,
          labelKey: 'customer_name'
        },
        {
          name: 'billing_date',
          label: 'Billing Date',
          type: 'date',
          required: true,
        },
        {
          name: 'amount_due',
          label: 'Amount Due (₹)',
          type: 'number',
          required: true,
        },
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'customer_name', label: 'Customer' },
        { key: 'billing_date', label: 'Billing Date' },
        { key: 'amount_due', label: 'Amount Due' },
      ],
      data: bills,
      relations: { customers: customers },
    },
  };

  const currentSection = sections[activeTab];

  const renderTabButton = (tabName, title) => (
    <button
      onClick={() => {
        setActiveTab(tabName);
        clearForm();
      }}
      className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200
        ${
          activeTab === tabName
            ? 'bg-white text-indigo-600 border-b-0 shadow'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
      `}
    >
      {title}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <header className="bg-indigo-700 text-white shadow-lg">
        <div className="container mx-auto px-4 py-5">
          <h1 className="text-3xl font-bold">Electricity Billing System</h1>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="flex border-b border-gray-300">
          {renderTabButton('customers', 'Customers')}
          {renderTabButton('meters', 'Meters')}
          {renderTabButton('readings', 'Readings')}
          {renderTabButton('bills', 'Bills')}
        </div>

        {error && (
          <div className="my-4 p-3 bg-red-100 text-red-700 border border-red-300 rounded-md">
            <strong>Error:</strong> {error}
          </div>
        )}
        {loading && !error && (
          <div className="my-4 p-3 bg-blue-100 text-blue-700 border border-blue-300 rounded-md">
            Loading...
          </div>
        )}

        <div className="mt-6">
          <CrudForm
            fields={currentSection.fields}
            relations={currentSection.relations}
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            clearForm={clearForm}
            editingId={editingId}
          />
          <CrudTable
            data={currentSection.data}
            columns={currentSection.columns}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </main>
    </div>
  );
}

export default App;