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


module.exports = {
    updateField
}