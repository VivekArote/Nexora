import React from 'react'
import CreateCompanyMaster from './CreateCompanyMaster'
import { useParams } from 'react-router-dom';
import { useGetCompanyMasterQuery, useGetDealQuery } from '../../../features/allApi';
import LoadingHV from '../../../atoms/loading/LoadingHV';

const MainCompanyMaster = () => {
    const {id}=useParams()
    const {
      data: data,
      isLoading: isLoading,
      isFetching: fetch,
      error: error,
    } = useGetCompanyMasterQuery({_id:id});
  
    return <div>{fetch ? <LoadingHV/> : <CreateCompanyMaster  formValue={data}/> }</div>;
  };
  

export default MainCompanyMaster
