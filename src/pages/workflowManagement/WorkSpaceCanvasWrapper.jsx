import React from 'react';
import { useParams } from 'react-router-dom';
import WorkSpaceCanvas from './WorkSpaceCanvas';

// This component is used to wrap WorkSpaceCanvas and use the key attribute to unMount and re-Mount the component again whenever the studyShortName is changed. 
// The study short name is taken from the URL 

const WorkSpaceCanvasWrapper = () => {
  const { studyShortName } = useParams();

  return <WorkSpaceCanvas key={`${studyShortName}`} />;
};

export default WorkSpaceCanvasWrapper;