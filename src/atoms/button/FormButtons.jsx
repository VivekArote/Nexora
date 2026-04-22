import React from 'react';
import { Popconfirm } from 'antd';

const FormButtons = ({ 
  onSubmit, 
  onCancel, 
  isLoading, 
  isUpdate = false,
  submitText = "Submit",
  cancelText = "Cancel"
}) => {
  return (
    <div className="flex justify-end gap-4 mt-6">
      <Popconfirm
        title="Are you sure you want to cancel?"
        description="Unsaved changes will be lost."
        onConfirm={onCancel}
        okText="Yes"
        cancelText="No"
        okButtonProps={{ danger: true }}
      >
        <button
          type="button"
          className="px-4 py-2 text-sm font-medium rounded bg-red-600 text-white hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          {cancelText}
        </button>
      </Popconfirm>
      <button
        type="submit"
        disabled={isLoading}
        className="px-4 py-2 text-sm font-medium rounded bg-indigo-600 text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
      >
        {isLoading ? "Submitting..." : isUpdate ? "Update" : submitText}
      </button>
    </div>
  );
};

export default FormButtons; 