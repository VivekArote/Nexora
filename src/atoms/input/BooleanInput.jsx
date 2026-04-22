import { ErrorMessage, Field } from "formik";
import React from "react";

const BooleanInput = ({ label, name, required }) => {
  return (
    <div className="my-4">
      <label className="block text-sm font-medium leading-6 text-gray-900">
        {label}
      </label>
      <Field
        required={required}
        name={name}
        type="checkbox"
        className="mr-2 leading-tight"
      />
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-600 text-sm mt-1"
      />
    </div>
  );
};

export default BooleanInput;
