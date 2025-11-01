# n8n-nodes-echtpost

This is an n8n community node that lets you use EchtPost in your n8n workflows.

EchtPost is a postcard sending service that allows you to send physical postcards via API. This node enables you to integrate postcard sending into your n8n automation workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

### Community Nodes (Recommended)

For users on n8n v0.187.0 and above:
1. Go to **Settings > Community Nodes**
2. Select **Install**
3. Enter `n8n-nodes-echtpost` in **Enter npm package name**
4. Agree to the risks
5. Select **Install**

### Manual Installation

To use this node, install it to your n8n instance:

```bash
npm install n8n-nodes-echtpost
```

## Operations

### Add Card
Creates and sends a physical postcard via the EchtPost API.

#### Required Parameters:
- **Template ID**: The ID of your EchtPost template (must be created in your EchtPost account)
- **Recipient Name**: Full name of the recipient
- **Street**: Street address
- **Postal Code**: Postal/ZIP code
- **City**: City name
- **Country**: Country code (e.g., DE for Germany)

#### Optional Parameters:
- **Confirmation Email**: Email address to receive sending confirmation

## Credentials

To use this node, you need an EchtPost API key. 

### Getting Your API Key:
1. Log in to your [EchtPost account](https://www.echtpost.de/)
2. Navigate to your account settings
3. Generate an API key

### Setting Up Credentials in n8n:
1. Go to **Credentials** in n8n
2. Create new **EchtPost API** credentials
3. Enter your API key
4. Save the credentials

## Compatibility

This node was developed and tested with n8n version 1.0.0+

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)
* [EchtPost API Documentation](https://hilfe.echtpost.de/article/453/postkartenversand-uber-api-programmierschnittstelle)
* [EchtPost Website](https://www.echtpost.de/)

## Version history

### 0.1.0
Initial release with Add Card operation supporting the EchtPost API v1/cards endpoint.

## License

[MIT](LICENSE)
