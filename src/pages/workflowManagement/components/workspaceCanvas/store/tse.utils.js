import { setModelPathValue, getValueByPath, anyParameterHasErrors } from "./store.utils";
import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import { OBJECT, MODEL_KEYS, VALUE, ORDER, TSEMODEL_KEYS } from '@core/constants';

const getMaturityPath = (path, selectedIndex) => {
    const { MATURITYDAT } = TSEMODEL_KEYS;

    const maturitydatKey = MATURITYDAT;
    const arr = path.split('.');
    if (arr.length < 2) return arr;
    const newArray = [...arr];
    newArray[newArray.length - 2] = selectedIndex === undefined ? maturitydatKey : `${selectedIndex}-${maturitydatKey}`;
    return newArray.join('.');
};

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

const checkOutdoorTempConditions = (model) => {
    const { OUTDOOR, OUTDOOR_PARAMETERS, DEFAULT_VALUE } = TSEMODEL_KEYS;
    const [maxi_temp, maxi_24h_avg_temp, mini_temp] = OUTDOOR_PARAMETERS;
    for (let key of OUTDOOR_PARAMETERS) {
        const userValue = model[OUTDOOR][key][VALUE][VALUE];
        const defaultValue = model[OUTDOOR][key][VALUE][DEFAULT_VALUE];
        if (userValue === '') {
            return [false, false];
        } switch (key) {
            case maxi_temp:
            case maxi_24h_avg_temp: if (+userValue > defaultValue) {
                return [true, false];
            } break;
            case mini_temp: if (+userValue < defaultValue) {
                return [true, false];
            } break;
        }
    } return [true, true];
};

const updateDefaultValues = (selectedIndex, paramDefaults, mainCircuit, roomCondition) => {
    const { MATURITYDAT, BASE, NOT_APPLICABLE } = TSEMODEL_KEYS;
    const updatePropertyValue = (property, paramDefaults, key) => {
        const defaultValue = paramDefaults[key];
        if (paramDefaults.hasOwnProperty(key) && property.hasOwnProperty(key)) {
            property[key][VALUE][VALUE] = defaultValue;
            if (defaultValue.length && property[key].hasOwnProperty(`${selectedIndex}-${MATURITYDAT}`))
                property[key][`${selectedIndex}-${MATURITYDAT}`][VALUE] = defaultValue == NOT_APPLICABLE ? NOT_APPLICABLE : BASE;
        }
    }
    for (const key in paramDefaults) {
        updatePropertyValue(mainCircuit, paramDefaults, key);
        updatePropertyValue(roomCondition, paramDefaults, key);
    }
}

const handleCustomRoomNameChange = (model, path) => {
    const { INDOOR, MAIN_CIRCUIT, ROOM_HALL, CUSTOM_ROOM_HALL_NAME, ROOM_HALL_NAME, ROOM_HALL_CONDITION } = TSEMODEL_KEYS;

    if (path.includes(CUSTOM_ROOM_HALL_NAME)) {
        const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let roomCondition = roomHall[`${selectedIndex}-${ROOM_HALL_CONDITION}`];
        let customroom = mainCircuit[`${selectedIndex}-${CUSTOM_ROOM_HALL_NAME}`];
        const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, ROOM_HALL_NAME, customroom[VALUE][VALUE])
        roomHall.displayName = typeAndNameCombination
        updateUniqueDisplayName(mainCircuit,roomCondition,typeAndNameCombination)
    }
    return model;
};

const handleValueChange = (model, path) => {
    const { PRELIMINARY, BASE, INDOOR } = TSEMODEL_KEYS;

    if (path.endsWith(`${VALUE}.${VALUE}`) && path.includes(INDOOR)) {
        const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const maturitypaths = getMaturityPath(path, selectedIndex);
        const maturityValue = getValueByPath(model, maturitypaths);
        const userValue = getValueByPath(model, path);
        if (userValue?.length > 0 && maturityValue === PRELIMINARY) {
            model = setModelPathValue(model, maturitypaths, BASE);
        }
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

const handleEnvTypeDropdownChange = (model, path, defaultValues) => {
    const { INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, CUSTOM } = TSEMODEL_KEYS;

    if (path.includes(INDOOR_ENV_TYPE)) {
        const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let envtype = mainCircuit[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
        let room = mainCircuit[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
        if (selectedIndex) {
            const halls = defaultValues.find((dv) => dv.env === envtype[VALUE])?.halls;
            const selectedHalls = getRoomNamesRecursive(model[INDOOR]);
            const filteredHalls = halls.map((hall) => hall.hallName).filter((name) => !selectedHalls.includes(name));
            room.options = [...filteredHalls, CUSTOM];
            const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, INDOOR_ENV_TYPEDAT, envtype.value)
            roomHall.displayName = typeAndNameCombination
        }
    }
    return model;
};

const handleRoomNameChange = (model, path, defaultValues) => {
    const { CUSTOM, NOT_APPLICABLE, INDOOR, MAIN_CIRCUIT, INDOOR_ENV_TYPE, INDOOR_ENV_TYPEDAT, ROOM_HALL, ROOM_HALL_NAME, ROOM_HALL_NAMEDAT, ROOM_HALL_CONDITION } = TSEMODEL_KEYS;

    if (path.includes(ROOM_HALL_NAMEDAT)) {
        const [isOutDoorTempConditionsMet] = checkOutdoorTempConditions(model).reverse();
        const selectedIndex = path.split('.').map((part) => part.split('-')[0]).find((res) => !isNaN(Number(res)));
        const roomHall = model[INDOOR][`${selectedIndex}-${ROOM_HALL}`];
        let mainCircuit = roomHall[`${selectedIndex}-${MAIN_CIRCUIT}`];
        let roomCondition = roomHall[`${selectedIndex}-${ROOM_HALL_CONDITION}`];
        let envtype = mainCircuit[`${selectedIndex}-${INDOOR_ENV_TYPE}`][`${selectedIndex}-${INDOOR_ENV_TYPEDAT}`];
        let room = mainCircuit[`${selectedIndex}-${ROOM_HALL_NAME}`][`${selectedIndex}-${ROOM_HALL_NAMEDAT}`];
        let paramDefaults = defaultValues.find((dv) => dv.env === envtype?.value)?.halls?.find((hname) => hname.hallName === room?.value)?.params;
        if (paramDefaults) {
            paramDefaults = Object.fromEntries(
                Object.entries(paramDefaults).filter(([key, value]) => {
                    return isOutDoorTempConditionsMet || value === NOT_APPLICABLE
                })
            );
            Object.keys(paramDefaults).forEach((key) => {
                const newkey = `${selectedIndex}-${key}`;
                paramDefaults[newkey] = paramDefaults[key];
                delete paramDefaults[key];
                if (paramDefaults[newkey].length > 0) {
                    handleValueChange(model, path)
                }
            });
            updateDefaultValues(selectedIndex, paramDefaults, mainCircuit, roomCondition)
        }
        if (room.value !== CUSTOM) {
            const typeAndNameCombination = updateGroupEnvType(roomHall.displayName, ROOM_HALL_NAME, room.value)
            roomHall.displayName = typeAndNameCombination
            updateUniqueDisplayName(mainCircuit,roomCondition,typeAndNameCombination)
        }
    }
    return model;
};

export const handleTSERules = (model, path, defaultValues) => {
    model = handleEnvTypeDropdownChange(model, path, defaultValues);
    model = handleRoomNameChange(model, path, defaultValues);
    model = handleCustomRoomNameChange(model, path);
    return model;
}

export const handleTSEErrors = (selectedNode, keyPath) => {
    let errors;
    if (selectedNode?.nodeDetails) {
      const [,,...objPaths] = keyPath?.split('.')?.reverse() ?? [];
      const paramObject = getValueByPath(selectedNode.Input.Input_jsonb,objPaths.reverse().join('.'));
      errors = getValidationRuleErrors(
        paramObject?.value,
        selectedNode.isVectorValidationRequired,
        false
      );
  
      if (errors?.length) {
        paramObject["errors"] = [...errors];
        selectedNode.Input.isInputsHasAnyValidationErrors = true;
      } else {
        delete paramObject[MODEL_KEYS.Errors];
        if (
          !anyParameterHasErrors(selectedNode.Input.Input_jsonb)
        ) {
          selectedNode.Input.isInputsHasAnyValidationErrors = false;
        }
      }
    }
  }