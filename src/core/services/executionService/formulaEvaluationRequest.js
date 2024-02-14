import axios from "axios"

export const postFormulaEvaluationRequest = async (token, data) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/Expression/EvaluateExpression";
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const instance = axios.post(url, data, {
      headers: headers
    });
  
    return instance.then(res => res);
  }
  
  export const formulaEvaluationWrapperRequest = async (token, data) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/ExpressionEvaluationWrapper/EvaluateExpressionWrapper";
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const instance = axios.post(url, data, {
      headers: headers
    });
    return instance.then(res => res);
  }