const { extractMemory } = require("./services/memoryServices");


async function test(){

    const result = await extractMemory([
        {
            role:"user",
            content:"I have played guitar for 8 years."
        }
    ]);


    console.log(result);

}


test();