const URL = process.env.API;

export const getData = async () => {
    const response = await fetch(URL);
    
    if (!response.ok)
        throw new Error(`API returned ${response.status}`);

    return await response.json();
}