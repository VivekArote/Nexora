
import React, { useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as yup from "yup";

import { message, Popconfirm } from "antd";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import InputField from "../../../atoms/input/InputField";
import Dummy from "../../../atoms/input/Dummy";
import FormHeader from "../../../components/moduleHeaders/FormHeader";
import EResponse from "../../../atoms/response/EResponse";
import { useCreateCompanyMasterMutation, useUpdateCompanyMasterMutation } from "../../../features/allApi";
import FormButtons from '../../../atoms/button/FormButtons';
const handleSubmit = (values, createLead, formValue, updateLead, user) => {
  if (formValue?._id) {
    updateLead(values);
  } else {
    values.createdBy = user?._id;
    createLead(values);
  }
  // console.log(values)
};
const CreateCompanyMaster = ({ formValue }) => {

  const initialValues = {
    name: "",
  
  };



  const validationSchema = yup.object().shape({
    name: yup.string().required("Company name is required"),

   
  });
  
  
  const navigate = useNavigate();
  const { isAuthenticated, userToken, loading, user } = useSelector(
    (state) => state.user
  );

  const [createLead, GetLeadResponse] = useCreateCompanyMasterMutation();
  const [updateLead, GetUpdateLeadResponse] = useUpdateCompanyMasterMutation();
  const handleCancel = () => {
    navigate('/company-master');
  };
  return (
    <div className="flex min-h-full flex-1 flex-col   ">
      <FormHeader title={formValue?._id?`Update Company`:`Create Company`} />
      <EResponse
        error={GetLeadResponse?.error?.data?.message}
        Response={GetLeadResponse}
        type={"create"}
        navigateTo={'/company-master'}
      />
      <EResponse
        error={GetUpdateLeadResponse?.error?.data?.message}
        Response={GetUpdateLeadResponse}
        type={"update"}
        navigateTo={'/company-master'}


      />
      <div className=" sm:mx-auto w-full ">
        <Formik
          initialValues={formValue?._id ? formValue : initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) =>
            handleSubmit(values, createLead, formValue, updateLead, user)
          }
        >
          {({ isSubmitting,errors }) => (
            // <Form className="space-y-6">
            <Form
            className="grid grid-cols-1 gap-y-6 sm:grid-cols-2"
            style={{ gap: "1rem" }}
            >
              <InputField name={"name"} label={"Company Name"} />
      
            
              <Dummy />
              <div className="col-span-2 flex justify-end mt-6">
                <FormButtons
                  isLoading={GetLeadResponse?.isLoading || GetUpdateLeadResponse?.isLoading}
                  onCancel={handleCancel}
                  isUpdate={!!formValue?._id}
                />
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CreateCompanyMaster;

