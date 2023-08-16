import React, { useState, useMemo, useEffect } from "react";

const useDataModelParameters = (props) => {

    const getFilterData = (data, key) => {
        let output = data.filter(item => { return item.type === key });
        return output;
    }

    return {
        getFilterData
    };
};

export default useDataModelParameters;