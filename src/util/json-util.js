const updateField = (obj, fieldPath, newValue) => {
    let originObj = obj;
    let i = 0;
    while (i < fieldPath.length - 1 && obj) {
        obj = obj[fieldPath[i++]];
    }
    if (obj) {
        obj[fieldPath[fieldPath.length - 1]] = newValue;
    } else {
        console.warn(`Cannnot find ${fieldPath.join('/')} in obj: ${JSON.stringify(originObj)}`);
    }
}

const getValueField = (obj, fieldPath) => {
    let originObj = obj;
    let i = 0;
    while (i < fieldPath.length - 1 && obj) {
        obj = obj[fieldPath[i++]];
    }
    if (obj) {
        return obj[fieldPath[fieldPath.length - 1]];
    } else {
        throw new Error(`Cannnot find ${fieldPath.join('/')} in obj: ${JSON.stringify(originObj)}`);
    }
}


module.exports = {
    updateField,
    getValueField
}