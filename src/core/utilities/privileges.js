export const checkStudyPrivileges = (
  selectedStudy,
  privilegeConstant,
  selectedStudyData
) => {
  return (
    selectedStudy &&
    selectedStudy[0] &&
    selectedStudy[0].privileges &&
    selectedStudy[0].privileges.includes(privilegeConstant) &&
    selectedStudyData?.study_id === selectedStudy[0].scope_id
  );
};

export const checkPrivileges = (roles, privilegeType, projectId = 0) => {
  if (roles?.application[0]?.privileges && roles?.application[0]?.privileges !== undefined && roles?.application[0]?.privileges?.indexOf(privilegeType) !== -1) {
    return true;
  } else if (projectId !== 0) {
    const result = roles?.projects?.filter((obj) => obj.scope_id === projectId);
    if (result?.length > 0) {
      if (result[0]?.privileges?.indexOf(privilegeType) !== -1) {
        return true;
      } else {
        return false;
      }
    }
  } else {
    return false;
  }
};
