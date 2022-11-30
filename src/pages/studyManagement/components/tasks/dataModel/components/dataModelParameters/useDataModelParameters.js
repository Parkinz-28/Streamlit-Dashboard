import React, { useState, useMemo, useEffect } from "react";

const useDataModelParameters = (props, classes, newGroupName) => {


    const Tdata = [
        {
            "dm_id": "",
            "reference": "",
            "name": "",
            "description": "",
            "state": "",
            "study_id": "",
            "study_resource_group_id": "",
            "tags": [
                {
                    "name": "",
                    "value": "",
                },
                
            ],
            "nodes": [ ]
        }
    ];

    useEffect(()=>{
        if(newGroupName) {
            data.push(
                {
                    "group_id": "G1",
                    "name": newGroupName,
                    "type": "Group",
                    "nodes": [
                    ]
                }
            )
            setData(data);
        }
    },[newGroupName])
    const [data, setData] = useState(Tdata[0].nodes ?? []);

    const getFilterData = (data,key) => {
        let output = data.filter(item=>{return item.type===key});
        return output;
    }

    return {
        data,getFilterData
    };
};

export default useDataModelParameters;