import React from 'react';
import { useParams } from 'react-router-dom';
import WorkSpaceCanvas from './WorkSpaceCanvas';

const WorkSpaceCanvasWrapper = () => {
  const { studyShortName } = useParams();

  return <WorkSpaceCanvas key={`${studyShortName}`} />;
};

export default WorkSpaceCanvasWrapper;