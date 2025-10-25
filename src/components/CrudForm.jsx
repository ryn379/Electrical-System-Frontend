import React from 'react'

const CrudForm = ({ fields, relations, formData, setFormData, onSubmit, clearForm, editingId }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }))
  };

  return (
    <form onSubmit={onSubmit} className='p-6 bg-white rounded-lg shadow-md space-y-4 mb-6'>
      <h3 className='text-xl font-semibold text-gray-700'>
        {editingId ? 'Update Entry' : 'Create New Entry'}
      </h3>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        {fields.map(field => (
          <div key={field.name}>
            <label htmlFor={field.name} className='block text-sm font-medium text-gray-600'>{field.label}</label>
            {field.type === 'select' ? (
              <select id={field.name} name={field.name} value={formData[field.name] || ''} onChange={handleChange} required={field.required} className='mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm'>
                <option value="" disabled>Select {field.label}</option>
                {relations[field.dataSource] && relations[field.dataSource].map(item => (
                  <option key={item.id} value={item.id}>
                    {
                      item[field.labelKey] || item.id
                    }
                  </option>
                ))}
              </select>
            ) : (
              <input type={field.type} id={field.name} name={field.name} value={formData[field.name] || ''} onChange={handleChange} required={field.required} className='mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm' />
            )}
          </div>
        ))}
      </div>
      <div className='flex justify-end space-x-3'>
        <button type='button' onClick={clearForm} className='px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50'>Cancel</button>
        <button type='submit' className='px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50'>{editingId ? 'Update' : 'Create'}</button>
      </div>
    </form>
  )
}

export default CrudForm
