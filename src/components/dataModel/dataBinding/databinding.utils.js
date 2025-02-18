import { NonNumericRegex } from "@core/utilities/regex";

export const getSortedNodesByStation = (nodes, station_name_key, target_station) => {
    return [
        // Filter nodes that match the target station
        ...nodes.filter(node => node[station_name_key] === target_station),
        
        // Filter nodes that do not have a station name
        ...nodes.filter(node => !node[station_name_key]),
        
        // Filter nodes that have a station name but do not match the target station
        ...nodes.filter(node => (node[station_name_key] !== target_station) && node[station_name_key])
        
        // Sort the combined nodes array numerically by the station name
        .sort((a, b) => {
        // Regular expression to remove non-numeric characters
            const stationA = parseInt(a[station_name_key].replace(NonNumericRegex, ""), 10);
            const stationB = parseInt(b[station_name_key].replace(NonNumericRegex, ""), 10);
            return stationA - stationB;
        })
    ];
};