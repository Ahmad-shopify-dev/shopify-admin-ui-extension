import { useEffect, useRef } from "react";
import { useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  // GET PRODUCT BY ID AND THEN STORE METAFIELD DATA TO THAT PRODUCT
  // const url = new URL(request.url);
  // const productId = url.get("productId");
  // // GET PRODUCT FROM QUERY 
  // return {
  //   product: response_of_query
  // };

  const response = await admin.graphql(
    `query GetProduct($id: ID!) {
      product(id: $id) {
        id
        title
        description
        metafield(key: "demo_info", namespace: "$app") {
          value
        }
      }
    }`, 
    {
      variables: {
        id: "gid://shopify/Product/6950096175233"
      }
    }
  );
  const data = await response.json();

  return {
    product: data.data.product
  }
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  // STORE DATA TO THE METAFIELD OF THAT DATA
  // FOR MULTIPLE FORMS YOU CAN GET INTENTS

  const formData = await request.formData();
  const id = formData.get("id");
  let metafieldValue = formData.get("metafieldvalue");
  const value = formData.get("metafield");

  metafieldValue = `${metafieldValue} | ${value}`;

  const response = await admin.graphql(
    `mutation {
      metafieldsSet(metafields: [
        {
          ownerId: "${id}"
          namespace: "$app"
          key: "demo_info"
          type: "single_line_text_field"
          value: "${metafieldValue}"
        }
      ]) {
          metafields {
            id
          }
      }
    }`
  );

  return {
    success: true
  };
};

export default function Index() {
  // FETCHER IS USED TO LOAD DYNAMIC DATA AFTER PAGE LOAD (get only partial data)
  const fetcher = useFetcher();
  const formRef = useRef();

  // USELOADERDATA IS USED TO LOAD DATA INITIALLY OF THE PAGE LOAD
  const loader = useLoaderData();
  const product = loader?.product;


  // IF YOU WANT TO PASS SOME DATA TO LOADER 
  // useEffect(() => {
  //   const productId = 7893729483743;
  //   fetcher.load(`/app?productId=${productId}`);

  //   console.log(fetcher.data.product)
  // }, []);

  useEffect(() => {
    if(fetcher?.data?.success) {
      formRef.current?.reset();
    }
  }, [fetcher.data])

  return (
    <s-page heading="Shopify app template" gap>
      <s-stack gap="base">
        {
          product ? (
            <s-box
              padding="base"
              borderRadius="base"
              border="base" 
              inlineSize="500px"
            >
              <s-stack padding="base" gap="small">
                <s-text>Product Data</s-text>
                <s-heading>
                  <strong>ID: </strong> { product.id }
                </s-heading>
                <s-text>
                  <strong>Title: </strong> { product.title }
                </s-text>
                <s-text>
                  <strong>Description: </strong> { product.description }
                </s-text>
                <s-heading>
                  <strong>METAFIELD: </strong> <pre>{ product?.metafield && product?.metafield?.value }</pre>
                </s-heading>
              </s-stack>
            </s-box>
          ): (
            <s-text>Proudct not loaded yet </s-text>
          )
        }

        <s-box inlineSize="500px" marginBlock="base" padding="base" border="base" borderRadius="base">
          <s-stack padding="base" gap="small">
            <s-text>Metafield Update Form</s-text>
            <fetcher.Form method="POST" ref={formRef}>
              <s-stack gap="small">
                <s-text-field placeholder="Enter metafield value..." name="metafield"></s-text-field>
                <input type="hidden" name="id" value={product.id ? product.id: ''}/>
                <input type="hidden" name="metafieldvalue" value={product?.metafield?.value ? product.metafield.value: ''}/>
                <s-button variant="primary" type="submit" loading={fetcher.state === 'submitting'}>Save</s-button>
              </s-stack>
            </fetcher.Form>
          </s-stack>
        </s-box>
      </s-stack>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
