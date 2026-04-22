import React from 'react'
import { useParams } from 'react-router-dom';
import { useGetMeetingQuery, useGetTypeOfBuyerQuery } from '../../../features/allApi';
import LoadingHV from '../../../atoms/loading/LoadingHV';
import CreateTypeOfBuyer from './CreateTypeOfBuyer';

const MainTypeOfBuyer = ({buyer_id,performCancel,lead_id}) => {
  const {id}=useParams()
  const {
    data: data,
    isLoading: isLoading,
    isFetching: fetch,
    error: error,
  } = useGetTypeOfBuyerQuery({_id: buyer_id?._id});
  console.log("Id", buyer_id);
  return <div>{fetch ? <LoadingHV /> : <CreateTypeOfBuyer formValue={data} performCancel={performCancel}/> }</div>;
};


export default MainTypeOfBuyer