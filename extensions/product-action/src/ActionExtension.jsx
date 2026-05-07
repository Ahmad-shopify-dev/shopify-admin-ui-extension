import "@shopify/ui-extensions/preact";
import {render} from 'preact';
import {useEffect, useState} from 'preact/hooks';
import { getMetafieldById, updateMetafield } from "./utils";

export default async () => {
  render(<Extension />, document.body);
}

function formValidator(input) {
  return {
    isValid: Boolean(input),
    errors: {
      text: !input,
    }
  }
}

function Extension() {
  const {i18n, close, data, extension: {target}, intents} = shopify;

  // YOU CAN GET THE ISSUE ID HERE SENDED BY THE BLOCK EXTENSION
  // const issueId = intents?.launchUrl
  //   ? new URL(intents?.launchUrl)?.searchParams?.get("id")
  //   : null;


  const [errors, setErrors] = useState(null);
  const [posts, setPosts] = useState(null);
  const [postValue, setPostValue] = useState("");

  const productId = data?.selected[0]?.id;


  const saveHandler = async () => {
    const {isValid, errors} = formValidator(postValue);
    setErrors(errors)

    if(isValid) {
      const currentPosts = posts;
      currentPosts.push(postValue);
      const mergeText = currentPosts.join("|");
      const response = await updateMetafield(productId, mergeText);
      close();
      console.log(response);
    }
  }

  const cancelHandler = async () => {
    setPostValue("");
    setErrors(null);
    close();
  }

  const changeHandler = (e) => {
    setPostValue(e.target.value);
  }

  useEffect(() => {
    (async () => {
      const product = await getMetafieldById(productId);
      const metafieldPosts = product.metafield.value.split("|");
      setPosts(metafieldPosts);
    })()
  }, []);
  
  return (
    // The AdminAction component provides an API for setting the title and actions of the Action extension wrapper.
    <s-admin-action>
      <s-stack direction="block">
        <s-text-field 
          error={errors?.text ? 'Enter value in the input field.': ''}
          name="metafield" 
          placeholder="Add metafield..." 
          value={postValue} onInput={changeHandler}></s-text-field>
      </s-stack>
      <s-text>Total Posts: {posts && posts.length}</s-text>
      <s-button slot="primary-action" onClick={saveHandler}>Create</s-button>
      <s-button slot="secondary-actions" onClick={cancelHandler}>Close</s-button>
    </s-admin-action>
  );
}


