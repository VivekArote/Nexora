import React, { useEffect, useState } from "react";
import { Formik, Form, Field, ErrorMessage, useFormikContext } from "formik";
import * as yup from "yup";
import {
  useCreateCompanyMutation,
  useCreateDealMutation,
  useCreateProductsMutation,
  useFetchUserQuery,
  useUpdateCompanyMutation,
  useUpdateDealMutation,
  useUpdateProductMutation,
  useGetLeadDetailsQuery
} from "../../../features/allApi";
import { Button, message, Popconfirm } from "antd";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import InputField from "../../../atoms/input/InputField";
import Dummy from "../../../atoms/input/Dummy";
import FormHeader from "../../../components/moduleHeaders/FormHeader";
import EResponse from "../../../atoms/response/EResponse";
import SelectButton from "../../../atoms/select/SelectButton";
import {
  currencyCodes,
  dealStagesArray,
  dealTypeArray,
  FinalTotal,
  priceTypeArray,
  productType,
} from "../../../atoms/State";
import SelectProductDropDown from "../../../components/advanceSelections/SelectProductDropDown";
import ProductArray from "../../product/productarray/ProductArray";
import LeadPopUp from "../../lead/LeadPopUp";
import MainProduct from "../../product/form/MainProduct";
import { skipToken } from "@reduxjs/toolkit/query";
import FormButtons from '../../../atoms/button/FormButtons';
import DynamicFieldRenderer from "../../../components/dynamic-fields/DynamicFieldRenderer";
import { useFetchDynamicFieldsByModuleQuery } from "../../../features/allApi";

const CreateDeal = ({ formValue, performCancel, lead_id }) => {
  const handleSubmit = (values, createLead, formValue, updateLead, user, dynamicFields) => {
    if (!values?.lead) {
      return message.error("Select Lead");
    }
    
    // Extract dynamic field values
    const dynamicFieldValues = {};
    if (dynamicFields) {
      dynamicFields.forEach(field => {
        if (values[field.fieldName] !== undefined) {
          dynamicFieldValues[field.fieldName] = values[field.fieldName];
        }
      });
    }
    
    // Add dynamic fields to the form data
    const formData = {
      ...values,
      dynamicFields: dynamicFieldValues
    };
    
    if (formValue?._id) {
      updateLead(formData);
    } else {
      formData.createdBy = user?._id;
      console.log(formData);
      createLead(formData);
    }
    // console.log(values)
  };
  const initialValues = {
    dealType: "",
    dealStages: "",
    currencyType: "",
    dealValue: "",
    product: [],
    lead: lead_id, // Example ObjectId for lead
    totalWithDiscount: "",
  };
  const [modelShow, setModelShow] = useState(false);
  const performCancel2 = () => {
    setModelShow(false);
  };

  const productSchema = yup.object().shape({
    name: yup.string().required("Product name is required"),
    priceType: yup.string().required("Price type is required"),
    subscriptionCycle: yup.number(),
    billingCycle: yup.number(),
    price: yup
      .number()
      .required("Price is required")
      .positive("Price must be positive"),
    discount: yup
      .number()
      .required("Discount is required")
      .min(0, "Discount cannot be negative"),
    productType: yup.string().required("Product type is required"),
    quantity: yup
      .number()
      .required("Quantity is required")
      .positive("Quantity must be positive"),
  });

  const validationSchema = yup.object().shape({
    dealType: yup.string().required("Deal type is required"),
    dealStages: yup.string().required("Deal stages are required"),
    currencyType: yup.string().required("Currency type is required"),
    dealValue: yup
      .number()
      .required("Deal value is required")
      .positive("Deal value must be positive"),
    product: yup.array(),
    lead: yup.string().nullable(),
    totalWithDiscount: yup.number().nullable(),
  });
  const navigate = useNavigate();
  const { isAuthenticated, userToken, loading, user } = useSelector(
    (state) => state.user
  );

  // Fetch dynamic fields for deal module
  const { data: dynamicFields } = useFetchDynamicFieldsByModuleQuery({ moduleType: "deal" });

  const [createLead, GetLeadResponse] = useCreateDealMutation();
  const [updateLead, GetUpdateLeadResponse] = useUpdateDealMutation();
  const getProduct = (data) => {
    console.log(data);
  };
  const [leadShow, setLeadShow] = useState(false);
  const [selectedLead, setSelectedLead] = useState(formValue?._id ? formValue.lead : initialValues.lead);
  const handleCancel = () => {
    navigate("/deals");
  };
   const {
        data: leadData,
        isLoading: isLoadingLeadData,
        isFetching: fetchingLeadData,
        error: leadDataError,
      } = useGetLeadDetailsQuery(selectedLead ? { _id: selectedLead } : skipToken, {
        skip: !selectedLead,
      });
    

  return (
    <div className="flex min-h-full flex-1 flex-col   ">
      <FormHeader title={formValue?._id ? `Update Deal` : `Create Deal`} />
      <EResponse
        error={GetLeadResponse?.error?.data?.message}
        Response={GetLeadResponse}
        type={"create"}
        cancel={performCancel}
        navigateTo={lead_id ? "" : "/deals"}
      />
      <EResponse
        error={GetUpdateLeadResponse?.error?.data?.message}
        Response={GetUpdateLeadResponse}
        type={"update"}
        cancel={performCancel}
        navigateTo={lead_id ? "" : "/deals"}

      />
      <div className=" sm:mx-auto w-full ">
        <Formik
          initialValues={formValue?._id ? {
            ...formValue,
            ...(formValue.dynamicFields || {})
          } : initialValues}
          validationSchema={validationSchema}
          onSubmit={(values) =>
            handleSubmit(values, createLead, formValue, updateLead, user, dynamicFields)
          }
        >
          {({ isSubmitting, errors, values }) => (
            <>
              <Form
                className="grid grid-cols-1 gap-y-6 sm:grid-cols-2"
                style={{ gap: "1rem" }}
              >
                {console.log(FinalTotal(values?.product))}

                {lead_id ? null : (
                  <React.Fragment>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <button
                        onClick={() => setLeadShow(true)}
                        className="flex justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        type="button"
                        style={{ width: "200px" }}
                      >
                        {values?.lead?.length > 1 ? "Change Lead" : "Select Lead"}
                      </button>
                      {/* Show selected lead's name next to the button */}
                      {(!isLoadingLeadData && leadData) ? (
                        <span style={{ fontWeight: 500 }}>
                          Selected Lead: {leadData?.firstName} {leadData?.lastName}
                        </span>
                      ) : null}
                    </div>
                    <Dummy />
                  </React.Fragment>
                )}

                {leadShow && (
                  <LeadPopUp
                  setSelectedLead={setSelectedLead}
                  performCancel={() => setLeadShow(false)}
                  />
                )}

                <SelectButton
                  array={dealTypeArray}
                  name={"dealType"}
                  label={"Deal Type"}
                />
                <SelectButton
                  array={dealStagesArray}
                  name={"dealStages"}
                  label={"Deal Stages"}
                />
                <SelectButton
                  array={currencyCodes}
                  name={"currencyType"}
                  label={"Currency Type"}
                />

                <InputField
                  type={"number"}
                  name={"dealValue"}
                  label={"Deal Value"}
                />
                <SelectProductDropDown getProduct={getProduct} values={values} />
                <Dummy />
                <div className="sm:col-span-2" style={{ span: "4" }}>
                  <ProductArray label={"Products"} name={"product"} setModelShow={setModelShow} />
                </div>

                {/* Dynamic Fields Section */}
                {dynamicFields && dynamicFields.length > 0 && (
                  <>
                    <DynamicFieldRenderer 
                      fields={dynamicFields}
                      initialValues={formValue?._id ? formValue : {}}
                      mode="edit"
                    />
                  </>
                )}

                <div className="col-span-2 flex justify-end mt-6">
                <FormButtons
                  isLoading={GetLeadResponse?.isLoading || GetUpdateLeadResponse?.isLoading}
                  onCancel={handleCancel}
                  isUpdate={!!formValue?._id}
                />
              </div>
              </Form>
              
            </>
          )}
        </Formik>
        {modelShow && <MainProduct performCancel={performCancel2} />}

      </div>
    </div>
  );
};

export default CreateDeal;
