import React from 'react'

const CrudTable = ({ data, columns, onEdit, onDelete }) => {
  return (
    <div className='shadow-md rounded-lg overflow-x-auto'>
      <table className='min-w-full divide-y divide-gray-200 bg-white'>
        <thead className='bg-gray-50'>
            <tr>
                {columns.map(col => (
                    <th key={col.key} scope='col' className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>{col.label}</th>
                ))}
                <th scope='col' className='relative px-6 py-3'>
                    <span className='sr-only'>Actions</span>
                </th>
            </tr>
        </thead>
        <tbody className='bg-white divide-y divide-gray-200'>
            {data.length === 0 ? (
                <tr>
                    <td colSpan={columns.length + 1} className='px-6 py-4 text-center text-gray-500'>No data available.</td>
                </tr>
            ) : (
                data.map(item => (
                    <tr key={item.id} className='hover:bg-gray-50'>
                        {columns.map(col => (
                            <td key={col.key} className='px-6 py-4 whitespace-nowrap text-sm text-gray-700'>{item[col.key]}</td>
                        ))}
                        <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2'>
                            <button onClick={() => onEdit(item)} className='text-indigo-600 hover:text-indigo-900'>Edit</button>
                            <button onClick={() => onDelete(item.id)} className='text-red-600 hover:text-red-900'>Delete</button>
                        </td>
                    </tr>
                ))
            )}
        </tbody>
      </table>
    </div>
  )
}

export default CrudTable
