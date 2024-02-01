import axios from "axios"

export const postQueueExecutionRequest = async (token, data) => {
  const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/ExecutionRequest/QueueExecutionRequest";
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
  const instance = axios.post(url, data, {
    headers: headers
  });

  return instance.then(res => res);
}

export const postFormulaExecutionRequest = async (token, data) => {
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

export const postEvaluationWrapperRequest = async (token, data) => {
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