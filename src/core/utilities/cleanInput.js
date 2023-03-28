// export const cleanInput = (obj) => {
//   Object.entries(obj).forEach(item => {
//     const [key, value] = item;
//     if(value['type'] === "Group"){
//       delete value.nodes;
//       delete value.path;
//       delete value.isErrorMessages;
//       cleanInput(value);
//     }
//     else if(value['type'] === "Parameter"){
//       delete value.props;
//       delete value.path;
//       delete value.isErrorMessages;
//       cleanInput(value);
//     }
//     else if(value['type'] === "Property"){
//       if(value["value_type"] == "float" && !props.isVectorValidationRequired){
//         return value.value = parseFloat(value.value);
//       }else if(props.isVectorValidationRequired){
//         return value.value;
//       }
//       delete value.nodes;
//       delete value.path;
//       delete value.isErrorMessages;
//     }
//   });
//   return obj;
// }