import { OBJECT, MODEL_KEYS, VALUE, ORDER, TSEMODEL_KEYS } from '@core/constants';


export const deleteKeyFromPath = (obj, path, shouldReOrder) => {
    const keys = path.split('.')
    const lastKey = keys.pop();
    let currentObj = obj;
    for (const k of keys) {
        if (currentObj.hasOwnProperty(k)) {
            currentObj = currentObj[k];
        }
        else {
            return;
        }
    }
    let deletedOrderNumber = null;
    if (currentObj.hasOwnProperty(lastKey)) {
        deletedOrderNumber = currentObj[lastKey].order;
        delete currentObj[lastKey];
    }

    if (shouldReOrder) {
        reOrderObjects(currentObj, deletedOrderNumber)
    }

    return obj;
}

export const reOrderObjects = (obj, deletedOrderNumber) => {
    Object.keys(obj).forEach((key) => {
        if (typeof obj[key] === OBJECT && obj[key].hasOwnProperty(ORDER) && obj[key].order >= deletedOrderNumber) {
            const constantPart = key.split('-')[1];
            const orderNumber = obj[key].order - 1;
            const newKey = `${orderNumber}-${constantPart}`;
            obj[newKey] = {
                ...obj[key],
                order: orderNumber
            }
            if (key !== newKey) {
                delete obj[key];
            }
        }
        return key;
    })
    return obj;
}

const checkOutdoorTempConditions = (initValues,defaultValues) => {
    const { OUTDOOR, OUTDOOR_PARAMETERS } = TSEMODEL_KEYS;
    const [maxi_temp, maxi_24h_avg_temp, mini_temp] = OUTDOOR_PARAMETERS;
    for (let key of OUTDOOR_PARAMETERS) {
        const userValue = initValues[key][VALUE];
        const defaultValue = defaultValues[OUTDOOR][key];
        if (userValue === '' || Number.isNaN(+userValue)) {
            return [false, false];
        } switch (key) {
            case maxi_temp:
            case maxi_24h_avg_temp: if (+userValue > +defaultValue) {
                return [true, false];
            } break;
            case mini_temp: if (+userValue < +defaultValue) {
                return [true, false];
            } break;
        }
    } return [true, true];
};

const updateDefaultValues = (initValues,selectedIndex, paramDefaults) => {

    const { MATURITYDAT, BASE, NOT_APPLICABLE, PRELIMINARY } = TSEMODEL_KEYS;
    for (const parameterKey in paramDefaults) {
        const baseValue = paramDefaults[parameterKey];
        initValues[parameterKey] = {...initValues[parameterKey], [VALUE]: baseValue}
        if (baseValue?.length > 0  && initValues[parameterKey].hasOwnProperty(`${selectedIndex}-${MATURITYDAT}`)) {
            const maturityValue = initValues[parameterKey][`${selectedIndex}-${MATURITYDAT}`] ;
            if(maturityValue === PRELIMINARY){
                initValues[parameterKey] = {...initValues[parameterKey], [`${selectedIndex}-${MATURITYDAT}`]: baseValue === NOT_APPLICABLE ? NOT_APPLICABLE : BASE}
            }
        }
    }
}

const handleCustomRoomNameChange = (model,initValues, parameterKey) => {
    const { INDOOR, MAIN_CIRCUIT, ROOM_HALL, CUSTOM_ROOM_HALL_NAME, ROOM_HALL_NAME, ROOM_HALL_CONDITION } = TSEMODEL_KEYS;

    if (parameterKey.includes(CUSTOM_ROOM_HALL_NAME)) {
        const selectedIndex = parameterKey.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let roomCondition = roomHall[`${selectedIndex}-${ROOM_HALL_CONDITION}`];
        let customroomValue = initValues[parameterKey][VALUE];
        const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, ROOM_HALL_NAME, customroomValue)
        roomHall.displayName = typeAndNameCombination
        updateUniqueDisplayName(mainCircuit,roomCondition,typeAndNameCombination)
    }
    return model;
};

export const getRoomNamesRecursive = (obj, result = []) => {
    for (const key in obj) {
        if (typeof obj[key] === OBJECT) {
            const regexPattern = new RegExp(`^\\d+-${TSEMODEL_KEYS.ROOM_HALL_NAMEDAT}`)
            if (regexPattern.test(key)) {
                if (obj[key].value !== "") {
                    result.push(obj[key].value)
                }
            }
            else {
                getRoomNamesRecursive(obj[key], result)
            }
        }
    }
    return result;
}

const updateUniqueDisplayName = (mainCircuit,roomCondition,typeAndNameCombination) => {
    const updateDisplayName = (srcObj) => {
        Object.keys(srcObj).forEach((key)=>{
            if(srcObj[key]?.type === MODEL_KEYS.Parameter && srcObj[key].hasOwnProperty(MODEL_KEYS.uniqueDisplayName)){
                const [lastKey]= srcObj[key].uniqueDisplayName.split('.').reverse();
                srcObj[key].uniqueDisplayName = `${typeAndNameCombination}.${lastKey}`;
            }
        })
    }
    updateDisplayName(mainCircuit);
    updateDisplayName(roomCondition);
}

const updateGroupEnvType = (displayName, type, newValue) => {
    const { INDOOR_ENV_TYPEDAT, ROOM_HALL_NAME } = TSEMODEL_KEYS;
    let [envtype,...secondpart] = displayName.split('-');
    let rhname = secondpart.join('-');
    switch (type) {
        case INDOOR_ENV_TYPEDAT: envtype = newValue; break;
        case ROOM_HALL_NAME: rhname = newValue; break;
        default: break;
    }
    return `${envtype} - ${rhname}`;
}
const getSelectedRoomNamesByEnvType = (initValues,envType) => {
    const { INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT,ROOM_HALL_NAME, ROOM_HALL_NAMEDAT } = TSEMODEL_KEYS;
    let selectedRooms = [];
    for (const parameterKey in initValues) {
        if(parameterKey.includes('-') && parameterKey.includes(INDOOR_ENV_TYPE)){  
            const [index] = parameterKey.split('-'); 
            if(initValues[parameterKey][`${index}-${INDOOR_ENV_TYPEDAT}`] === envType){
                selectedRooms = [...selectedRooms, initValues[`${index}-${ROOM_HALL_NAME}`][`${index}-${ROOM_HALL_NAMEDAT}`]]
            }
        }
    }
    return selectedRooms;
}

const updateRoomNamesinAllOtherRooms = (model,selectedIndex,selectedEnvTypeValue,selectedRoomValue,initValues) => {
    const { INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, CUSTOM } = TSEMODEL_KEYS;
    Object.keys(model[INDOOR]).forEach((key)=>{
        if(key.endsWith(ROOM_HALL)){
            const index = key.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
            const roomHall = model[INDOOR][`${index}-${ROOM_HALL}`];
            let mainCircuit = roomHall[`${index}-${MAIN_CIRCUIT}`];
            let envTypeValue = initValues[`${index}-${INDOOR_ENV_TYPE}`][`${index}-${INDOOR_ENV_TYPEDAT}`];
            if(selectedEnvTypeValue === envTypeValue && index !== selectedIndex && selectedRoomValue !== CUSTOM){
                let room = mainCircuit[`${index}-${ROOM_HALL_NAME}`][`${index}-${ROOM_HALL_NAMEDAT}`];
                room.options = room.options.filter((room)=> room !== selectedRoomValue);
            }
        }
    })
}

const handleEnvTypeDropdownChange = (model,initValues, parameterKey, defaultValues) => {
    const { INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, CUSTOM } = TSEMODEL_KEYS;

    if (parameterKey.includes(INDOOR_ENV_TYPE)) {
        const selectedIndex = parameterKey.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let envTypeValue = initValues[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
        if (!envTypeValue) {
            return; // Exit the function early if envTypeValue is not valid
        }
        let room = mainCircuit[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
        if (selectedIndex && !initValues[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`]) {
            const prefixIndex = model[INDOOR]?.actions?.add?.groupDisplayPrefix;
            const halls = defaultValues.find((dv) => dv.env === envTypeValue)?.halls;
            const selectedHalls = getSelectedRoomNamesByEnvType(initValues,envTypeValue);
            const filteredHalls = halls.map((hall) => hall.hallName).filter((name) => !selectedHalls.includes(name));
            room.options = [...filteredHalls, CUSTOM];
            const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, INDOOR_ENV_TYPEDAT, envTypeValue)
            roomHall.displayName = `${prefixIndex}${selectedIndex} ${typeAndNameCombination}`;
        }
    }
    return model;
};


const handleRoomNameChange = (model,initValues, parameterKey, valueKey, defaultValues) => {
    const { CUSTOM, NOT_APPLICABLE, INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, ROOM_HALL_CONDITION } = TSEMODEL_KEYS;

    if (valueKey.includes(ROOM_HALL_NAMEDAT)) {
        const [isOutDoorTempConditionsMet] = checkOutdoorTempConditions(initValues,defaultValues).reverse();
        const selectedIndex = parameterKey.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let roomCondition = roomHall[`${selectedIndex}-${ROOM_HALL_CONDITION}`];
        let envTypeValue = initValues[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
        let roomValue = initValues[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
        let paramDefaults = defaultValues?.indoor_equipment_station.find((dv) => dv.env === envTypeValue)?.halls?.find((hname) => hname.hallName === roomValue)?.params;
        if (paramDefaults) {
            paramDefaults = Object.fromEntries(
                Object.entries(paramDefaults).filter(([_, value]) => {
                    return isOutDoorTempConditionsMet || value === NOT_APPLICABLE
                })
            );
            Object.keys(paramDefaults).forEach((key) => {
                const newkey = `${selectedIndex}-${key}`;
                paramDefaults[newkey] = paramDefaults[key];
                delete paramDefaults[key];
            });
            updateDefaultValues(initValues,selectedIndex, paramDefaults)
        }
        if (roomValue !== CUSTOM) {
            const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, ROOM_HALL_NAME, roomValue)
            roomHall.displayName = typeAndNameCombination
            updateUniqueDisplayName(mainCircuit,roomCondition,typeAndNameCombination)
        }
        updateRoomNamesinAllOtherRooms(model,selectedIndex,envTypeValue,roomValue,initValues)
    }
    return model;
};

export const handleTSERules = (model,initValues, parameterKey, valueKey, defaultValues) => {
    const indoorDefaults= defaultValues?.indoor_equipment_station;
    model = handleEnvTypeDropdownChange(model,initValues, parameterKey, indoorDefaults);
    model = handleRoomNameChange(model,initValues, parameterKey, valueKey, defaultValues);
    model = handleCustomRoomNameChange(model,initValues, parameterKey);
    return {model,initValues};
}

export const updateRoomOptionsForAllIndoorEnvironmentParams = (model, initValues, defaultValues) => {
    const { INDOOR, INDOOR_ENV_TYPE, ROOM_HALL } = TSEMODEL_KEYS;
    Object.keys(model[INDOOR]).forEach((key)=>{
        if (key.endsWith(ROOM_HALL)){
            const index = key.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
            handleEnvTypeDropdownChange(model, initValues, `${index}-${INDOOR_ENV_TYPE}`, defaultValues?.indoor_equipment_station);
        }
    });
}