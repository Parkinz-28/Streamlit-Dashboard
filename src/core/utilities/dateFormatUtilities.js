
export const dateFormating=(data)=>{
    const year = new Date(data).getFullYear();
    const month = ("0" + (new Date(data).getMonth() + 1)).slice(-2);
    const date = ("0" + new Date(data).getDate()).slice(-2)
    return `${year}-${month}-${date}`
}

export const dateVerification = (data) => {
    const now = new Date();
    const enteredDate = data.getFullYear()+String(data.getMonth() + 1).padStart(2, '0')+String(data.getDate()).padStart(2, '0');
    const currentDate = now.getFullYear()+String(now.getMonth() + 1).padStart(2, '0')+String(now.getDate()).padStart(2, '0');
    return enteredDate === currentDate;
}