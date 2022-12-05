export const checkStudyPrivileges = (selectedStudy, privilegeConstant, selectedStudyData) => {
    return (selectedStudy && selectedStudy[0] && selectedStudy[0].privileges && selectedStudy[0].privileges.includes(privilegeConstant) && selectedStudyData?.study_id === selectedStudy[0].scope_id)
};