import "@shopify/ui-extensions/preact";
import {render} from 'preact';
import { useEffect, useState } from "preact/hooks";
import { getMetafieldById, updateMetafield } from "./utils";

export default async () => {
  render(<Extension />, document.body);
}

function Extension() {

  const { data, navigation } = shopify;
  const [posts, setPosts] = useState([]); 
  const productId = data?.selected[0]?.id;

  // GETTING PRODUCT FROM SHOPIFY
  // YOU CAN WRITE YOUR OWN LOGIC TO GET PRODUCTS FROM YOUR APP BACKEND
  useEffect(() => {
    (async () => {
      const product = await getMetafieldById(productId);
      const metafieldPosts = product.metafield.value.split("|");
      setPosts(metafieldPosts);
    })()
  }, [productId]);

  const editHandler = (index) => {
    // NOW HERE WE ARE CONNECTING THE ISSUE AND THE ACTION EXTENSIONS
    // 'extension:extension_handle_to_redirect'
    // 'extension:extension_handle_to_redirect?id=id_of_specific_post'
    const url = 'extension:product-action';
    navigation.navigate(url);
  }

  const deleteHandler = async (index) => {
    console.log("Delete button clicked", index);
    const filterPosts = posts.filter((post, idx) => idx !== index);
    setPosts(filterPosts);
    const response = await updateMetafield(productId, filterPosts.join("|"));
    console.log(response)
  } 


  return (
    <s-admin-block heading="My Block Extension">
      <s-stack gap="small">
        <s-table>
          <s-table-header-row>
            <s-table-header>Post</s-table-header>
            <s-table-header>Edit</s-table-header>
            <s-table-header>Delete</s-table-header>
          </s-table-header-row> 
          <s-table-body>
            {
              posts && posts.map((post, index) => (
                <s-table-row key={index}>
                  <s-table-cell>{post}</s-table-cell>
                  <s-table-cell>
                    <s-button icon="edit" onClick={() => editHandler(index)} />
                  </s-table-cell>
                  <s-table-cell>
                    <s-button icon="delete" onClick={() => deleteHandler(index)}/>
                  </s-table-cell>
                </s-table-row>
              ))
            }
          </s-table-body>
        </s-table>
      </s-stack>
    </s-admin-block>
  );
}