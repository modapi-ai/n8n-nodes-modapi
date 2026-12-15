# @modapi-ai/n8n-nodes-modapi

This is an n8n community node package. It lets you use [ModAPI](https://modapi.ai) in your n8n workflows.

ModAPI is a cheap LLM API gateway. One API key covers GPT, Claude, Gemini, DeepSeek, GLM, Kimi, Qwen and more, and every LLM is priced at its official rate minus a fixed discount from the channel group you pick.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/n8n-community-license/) workflow automation platform.

[Installation](#installation) · [Nodes](#nodes) · [Credentials](#credentials) · [Compatibility](#compatibility) · [Usage](#usage) · [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and enter `@modapi-ai/n8n-nodes-modapi` as the package name.

## Nodes

**ModAPI**
- **Chat → Send Message**: send a prompt to a model and get its reply, the finish reason and the token usage.
- **Model → Get Many**: get the IDs of the models your API key can use.

**ModAPI Chat Model**
- Connect it to an AI Agent or a chain as the chat model.

## Credentials

1. Sign in to ModAPI and open [API Keys](https://modapi.ai/keys).
2. Create a key for n8n. Choose Auto or a group that offers the models you plan to use. If you share the key, set model restrictions and a spending quota.
3. In n8n, create a **ModAPI API** credential and paste the key. n8n checks it by loading your model list, which does not use any tokens.

The base URL is built in, so the key is the only field.

## Compatibility

- **Minimum n8n version:** 2.16.0, the first stable release that includes version 1 of the n8n AI Node SDK.
- **Tested with:** n8n 2.50.9.

## Usage

**Choose a model.** The model list shows current chat models that your key can use. To use a model that is not in the list, switch the field to **By ID** and enter its exact ID from the [pricing page](https://modapi.ai/pricing).

**Streaming.** Both nodes request a streamed reply, because some models only support streaming. The ModAPI node returns the reply once it is complete.

**Example: summarize incoming text**
1. Add a trigger that outputs a text field, such as a form or a webhook.
2. Add the **ModAPI** node and select **Chat → Send Message**.
3. Select `gpt-6.2-sol` and enter a prompt such as `Summarize this: {{ $json.text }}` as an expression.
4. Use `{{ $json.content }}` in the next node.

**Example: AI Agent**
1. Add an **AI Agent** node.
2. Under **Chat Model**, add **ModAPI Chat Model**.
3. Select `claude-sonnet-5-5`.

**Troubleshooting**
- **401**: check the key and its expiry date.
- **403**: check the key's allowed models.
- **Model unavailable**: check the exact ID and that your group offers it.
- **Quota error**: check the key quota and account balance.

## Resources

- [Use ModAPI with n8n](https://modapi.ai/docs/integrations/n8n)
- [Current model IDs and prices](https://modapi.ai/pricing)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/installation/)

## License

[MIT](LICENSE.md)
