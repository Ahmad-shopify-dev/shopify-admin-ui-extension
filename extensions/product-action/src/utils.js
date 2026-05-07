// HERE WE WILL HIT THE SHOPIFY QUERY API TO GET THE METAFIELD DATA


export async function getMetafieldById(productId) {
    // THIS WILL RETURN THE DATA
    // SHOPIFY ALLOWS YOU TO MAKE AUTNENICATED REQESTS TO THE SERVER WITH SHOPIFY:ADMIN ENDPOINT
    const response = await fetch("shopify:admin/api/graphql.json", {
        method: 'POST',
        body: JSON.stringify({
            query: `
                query GetProduct($id: ID!) {
                    product(id: $id) {
                        id
                        title
                        metafield(namespace: "$app", key: "demo_info") {
                            value
                        }
                    }
                }
            `,
            variables: {
                id: productId
            }
            
        })
    });
    const data = await response.json();
    return data?.data?.product;
}

export async function updateMetafield(productId, newPosts) {
    const query = `
            mutation SetMetafield($ownerId: ID!, $key: String!, $namespace: String!, $type: String!, $value: String!){
                metafieldsSet(metafields: [{ownerId: $ownerId, namespace: $namespace, key: $key, type: $type, value: $value}]) {
                    metafields {
                        id
                        namespace
                        key
                        value
                    }
                    userErrors {
                        field
                        message
                        code
                    }
                }
            }`
    const variables = {
                ownerId: productId,
                namespace: "$app",
                key: "demo_info",
                type: "single_line_text_field",
                value: `${newPosts}`
            }
    const response = await createQuery(query, variables);
    const data = await response.json();
    return data.data; 
}


async function createQuery(query, variables) {
    const readyQueryFromData = {
        query,
        variables
    }
    const response = await fetch("shopify:admin/api/graphql.json", {
        method: "POST",
        body: JSON.stringify(readyQueryFromData)
    });
    return response
}
