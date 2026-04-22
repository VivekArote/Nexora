import React from 'react'
import { useParams } from 'react-router-dom';
import { useGetIndustryTypeQuery, useGetMeetingQuery, useGetTypeOfBuyerQuery } from '../../../features/allApi';
import LoadingHV from '../../../atoms/loading/LoadingHV';
import CreateSegment from './CreateIndustryType';

const MainSegment = ({buyer_id,performCancel,lead_id}) => {
  const {id}=useParams()
  const {
    data: data,
    isLoading: isLoading,
    isFetching: fetch,
    error: error,
  } = useGetIndustryTypeQuery({_id: buyer_id?._id});
  console.log("Id", buyer_id);
  return <div>{fetch ? <LoadingHV /> : <CreateSegment formValue={data} performCancel={performCancel}/> }</div>;
};


export default MainSegment;