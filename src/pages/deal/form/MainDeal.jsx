import React from 'react'
import CreateDeal from './CreateDeal'
import { useGetDealQuery } from '../../../features/allApi';
import { useParams } from 'react-router-dom';
import LoadingHV from '../../../atoms/loading/LoadingHV';

const MainDeal = ({lead_id,getData,performCancel}) => {
  const {id}=useParams()
  const {
    data: data,
    isLoading: isLoading,
    isFetching: fetch,
    error: error,
  } = useGetDealQuery({_id:getData?getData:id?id:null});

  return <div>{fetch ? <LoadingHV /> : <CreateDeal  lead_id={lead_id} formValue={data} performCancel={performCancel}/> }</div>;
};


export default MainDeal
