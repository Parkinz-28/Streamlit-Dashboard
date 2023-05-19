import axios from "axios"

const postUpdateMinMaxToleranceRequest = async (token, payload) => {
    const url = process.env.REACT_APP_UTILITY_SERVICE + "/MaxMinTolerance/UpdateMaxMinToleranceTemplate";
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
      try {
        const response = await axios.post(url, payload, {
          headers: headers
        });
        return response.data;
      } catch (error) {
        // Handle error here
        console.error("Error updating max min tolerance:", error);
        throw error;
      }
    };

export default postUpdateMinMaxToleranceRequest;