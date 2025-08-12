import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { useGetApplicationsQuery, useCreateApplicationMutation, useUpdateApplicationMutation, useDeleteApplicationMutation, useGetAllApplicationsQuery } from '../services/applicationsApi';

const initialForm = {
  name: '',
  cnic: '',
  email: '',
  passport: '',
  educationalDocs: {
    matric: '',
    inter: '',
    bachelor: '',
    other: ''
  },
  payment: {
    total: '',
    paid: '',
    receipt: ''
  },
  desiredCountries: []
};

const countryOptions = [
  'USA', 'UK', 'Canada', 'Australia', 'Germany', 'Italy', 'China', 'Turkey', 'Other'
];

const ApplicationForm = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // RTK Query hooks
  const { data, isLoading, isError, refetch } = useGetApplicationsQuery(undefined, {
    // Add cache key based on token to ensure unique cache per user
    refetchOnMountOrArgChange: true,
  });
  const [createApplication, { isLoading: isSubmitting }] = useCreateApplicationMutation();
  const [updateApplication] = useUpdateApplicationMutation();
  const [deleteApplication] = useDeleteApplicationMutation();
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [deleteId, setDeleteId] = useState(null);

  // For admin, fetch all applications
  const { data: allData, isLoading: isAllLoading, isError: isAllError, refetch: refetchAll } = useGetAllApplicationsQuery(undefined, { skip: !user || user.role !== 'admin' });

  // Use correct data source
  const applications = user?.role === 'admin' ? (allData?.applications || []) : (data?.applications || []);
  const loading = user?.role === 'admin' ? isAllLoading : isLoading;
  const errorLoading = user?.role === 'admin' ? isAllError : isError;
  const refetchApps = user?.role === 'admin' ? refetchAll : refetch;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDocChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({
          ...prev,
          educationalDocs: {
            ...prev.educationalDocs,
            [name]: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReceiptChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({
          ...prev,
          payment: {
            ...prev.payment,
            receipt: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      payment: {
        ...prev.payment,
        [name]: value
      }
    }));
  };

  const handleCountryChange = (e) => {
    const { value, checked } = e.target;
    setForm(prev => ({
      ...prev,
      desiredCountries: checked
        ? [...prev.desiredCountries, value]
        : prev.desiredCountries.filter(c => c !== value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await createApplication(form).unwrap();
      setSuccess('Application submitted successfully!');
      setForm(initialForm);
      refetch();
    } catch (err) {
      setError('Failed to submit application');
    }
  };

  const startEdit = (app) => {
    setEditingId(app._id);
    setEditForm({
      ...app,
      payment: { ...initialForm.payment, ...app.payment },
      educationalDocs: { ...initialForm.educationalDocs, ...app.educationalDocs },
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(initialForm);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEditPaymentChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      payment: {
        ...prev.payment,
        [name]: value
      }
    }));
  };

  const handleEditCountryChange = (e) => {
    const { value, checked } = e.target;
    setEditForm(prev => ({
      ...prev,
      desiredCountries: checked
        ? [...prev.desiredCountries, value]
        : prev.desiredCountries.filter(c => c !== value)
    }));
  };

  // Add to edit form logic:
  const handleEditDocChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm(prev => ({
          ...prev,
          educationalDocs: {
            ...prev.educationalDocs,
            [name]: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditReceiptChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm(prev => ({
          ...prev,
          payment: {
            ...prev.payment,
            receipt: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      await updateApplication({ id: editingId, ...editForm }).unwrap();
      setEditingId(null);
      setEditForm(initialForm);
      refetch();
    } catch (err) {
      setError('Failed to update application');
    }
  };

  const confirmDelete = async (id) => {
    setDeleteId(id);
  };

  const handleDelete = async () => {
    try {
      await deleteApplication(deleteId).unwrap();
      setDeleteId(null);
      refetch();
    } catch (err) {
      setError('Failed to delete application');
    }
  };

  const cancelDelete = () => setDeleteId(null);

  if (!user) {
    return <div className="text-center py-12">Please log in to submit or view applications.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h2 className="text-2xl font-bold mb-6">Application Form</h2>
      {error && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 p-2 mb-4 rounded">{success}</div>}
      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-6 rounded shadow">
        {/* Part 1: Client Details */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Client Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Name</label>
              <input name="name" value={form.name} onChange={handleChange} required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block mb-1">CNIC</label>
              <input name="cnic" value={form.cnic} onChange={handleChange} required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block mb-1">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block mb-1">Passport</label>
              <input name="passport" value={form.passport} onChange={handleChange} required className="w-full border p-2 rounded" />
            </div>
          </div>
        </div>
        {/* Part 2: Educational Documents */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Educational Documents</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Matric</label>
              <input name="matric" type="file" accept="application/pdf,image/*" onChange={handleDocChange} className="w-full" />
            </div>
            <div>
              <label className="block mb-1">Inter</label>
              <input name="inter" type="file" accept="application/pdf,image/*" onChange={handleDocChange} className="w-full" />
            </div>
            <div>
              <label className="block mb-1">Bachelor</label>
              <input name="bachelor" type="file" accept="application/pdf,image/*" onChange={handleDocChange} className="w-full" />
            </div>
            <div>
              <label className="block mb-1">Other</label>
              <input name="other" type="file" accept="application/pdf,image/*" onChange={handleDocChange} className="w-full" />
            </div>
          </div>
        </div>
        {/* Part 3: Payment */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Payment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Total Payment</label>
              <input name="total" type="number" value={form.payment.total} onChange={handlePaymentChange} required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block mb-1">Paid Payment</label>
              <input name="paid" type="number" value={form.payment.paid} onChange={handlePaymentChange} required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block mb-1">Receipt</label>
              <input name="receipt" type="file" accept="application/pdf,image/*" onChange={handleReceiptChange} className="w-full" />
            </div>
          </div>
        </div>
        {/* Desired Countries */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Desired Countries</h3>
          <div className="flex flex-wrap gap-4">
            {countryOptions.map(country => (
              <label key={country} className="flex items-center">
                <input
                  type="checkbox"
                  value={country}
                  checked={form.desiredCountries.includes(country)}
                  onChange={handleCountryChange}
                  className="mr-2"
                />
                {country}
              </label>
            ))}
          </div>
        </div>
        <button type="submit" disabled={isSubmitting} className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 disabled:opacity-50">
          {isSubmitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>

      {/* List of Previous Applications */}
      <div className="mt-12">
        <h2 className="text-xl font-bold mb-4">Previous Applications</h2>
        {loading ? (
          <div>Loading...</div>
        ) : errorLoading ? (
          <div className="text-red-600">Failed to load applications.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border rounded">
              <thead>
                <tr>
                  <th className="px-4 py-2 border">Name</th>
                  <th className="px-4 py-2 border">CNIC</th>
                  <th className="px-4 py-2 border">Email</th>
                  <th className="px-4 py-2 border">Passport</th>
                  <th className="px-4 py-2 border">Total Payment</th>
                  <th className="px-4 py-2 border">Paid</th>
                  <th className="px-4 py-2 border">Countries</th>
                  <th className="px-4 py-2 border">Date</th>
                  {user?.role === 'admin' && <th className="px-4 py-2 border">Sales Person</th>}
                  {user?.role === 'Sales' && <th className="px-4 py-2 border">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-4">No applications found.</td>
                  </tr>
                ) : (
                  applications.map(app => (
                    <tr key={app._id}>
                      {editingId === app._id ? (
                        <>
                          <td className="px-4 py-2 border"><input name="name" value={editForm.name} onChange={handleEditChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border"><input name="cnic" value={editForm.cnic} onChange={handleEditChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border"><input name="email" value={editForm.email} onChange={handleEditChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border"><input name="passport" value={editForm.passport} onChange={handleEditChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border"><input name="total" type="number" value={editForm.payment.total} onChange={handleEditPaymentChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border"><input name="paid" type="number" value={editForm.payment.paid} onChange={handleEditPaymentChange} className="w-full border p-1 rounded" /></td>
                          <td className="px-4 py-2 border">
                            {countryOptions.map(country => (
                              <label key={country} className="mr-2">
                                <input
                                  type="checkbox"
                                  value={country}
                                  checked={editForm.desiredCountries.includes(country)}
                                  onChange={handleEditCountryChange}
                                />
                                {country}
                              </label>
                            ))}
                          </td>
                          <td className="px-4 py-2 border">{new Date(app.createdAt).toLocaleDateString()}</td>
                          <td className="px-4 py-2 border">
                            {/* File inputs for editing educationalDocs */}
                            <div className="mb-1">
                              <label className="block text-xs">Matric:</label>
                              <input name="matric" type="file" accept="application/pdf,image/*" onChange={handleEditDocChange} className="w-full" />
                            </div>
                            <div className="mb-1">
                              <label className="block text-xs">Inter:</label>
                              <input name="inter" type="file" accept="application/pdf,image/*" onChange={handleEditDocChange} className="w-full" />
                            </div>
                            <div className="mb-1">
                              <label className="block text-xs">Bachelor:</label>
                              <input name="bachelor" type="file" accept="application/pdf,image/*" onChange={handleEditDocChange} className="w-full" />
                            </div>
                            <div className="mb-1">
                              <label className="block text-xs">Other:</label>
                              <input name="other" type="file" accept="application/pdf,image/*" onChange={handleEditDocChange} className="w-full" />
                            </div>
                            {/* File input for editing payment.receipt */}
                            <div className="mb-1">
                              <label className="block text-xs">Receipt:</label>
                              <input name="receipt" type="file" accept="application/pdf,image/*" onChange={handleEditReceiptChange} className="w-full" />
                            </div>
                            <button onClick={submitEdit} className="bg-green-500 text-white px-2 py-1 rounded mr-2">Save</button>
                            <button onClick={cancelEdit} className="bg-gray-400 text-white px-2 py-1 rounded">Cancel</button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-4 py-2 border">{app.name}</td>
                          <td className="px-4 py-2 border">{app.cnic}</td>
                          <td className="px-4 py-2 border">{app.email}</td>
                          <td className="px-4 py-2 border">{app.passport}</td>
                          <td className="px-4 py-2 border">{app.payment?.total}</td>
                          <td className="px-4 py-2 border">{app.payment?.paid}</td>
                          <td className="px-4 py-2 border">{app.desiredCountries?.join(', ')}</td>
                          <td className="px-4 py-2 border">{new Date(app.createdAt).toLocaleDateString()}</td>
                          {user?.role === 'admin' && (
                            <td className="px-4 py-2 border">{app.salesPerson?.name} <br/> <span className="text-xs text-gray-500">{app.salesPerson?.email}</span></td>
                          )}
                          {user?.role === 'Sales' && (
                            <td className="px-4 py-2 border">
                              <button onClick={() => startEdit(app)} className="bg-blue-500 text-white px-2 py-1 rounded mr-2">Edit</button>
                              <button onClick={() => confirmDelete(app._id)} className="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
                            </td>
                          )}
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Delete confirmation dialog */}
      {deleteId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 z-50">
          <div className="bg-white p-6 rounded shadow-lg">
            <p className="mb-4">Are you sure you want to delete this application?</p>
            <div className="flex justify-end gap-4">
              <button onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded">Delete</button>
              <button onClick={cancelDelete} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationForm; 