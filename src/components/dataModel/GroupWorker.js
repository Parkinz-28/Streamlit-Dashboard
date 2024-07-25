

self.onmessage = function (e) {
    const { type, payload } = e.data;
    if(type === "Group"){
        self.postMessage(FilterAndSortObject(type, payload));
    }
    
};

function FilterAndSortObject(type, payload) {
    if (payload) {
        const filteredObject = Object.entries(payload)
            .filter(([itemKey, item]) => item.type === type)
            .sort(([a, aitem], [b, bitem]) => aitem.order - bitem.order);

        return filteredObject;
    }
}

