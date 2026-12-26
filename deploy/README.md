# Deploy: framework-playwrite on Openship

OpenTofu owns one project (`framework-playwrite`) with one service (`web`), published on
`playwrite.op.dev.kahuna.adetify.com`. A push to `main` tests, builds the image, pushes it to Zot
tagged with the commit SHA, and applies this module (`.github/workflows/build-and-deploy.yml`).

## Once, before the first deploy

1. Create the project and note its id:

   ```sh
   openship project create --name framework-playwrite --type services --server <server id>
   ```

2. Mint a token scoped to that project (the secret is shown once):

   ```sh
   openship token create framework-playwrite-ci --expires 90 \
     --grant project:<project id>:read,write --grant server:<server id>:read
   ```

3. Fill the GitHub environment `production`, next to the existing `ZOT_URL` and `ZOT_API_KEY`:

   ```sh
   E=production
   gh variable set OS_ENDPOINT --env $E             # https://api.openship.example
   gh variable set OS_ORG_ID --env $E
   gh variable set OS_SERVER_ID --env $E
   gh variable set PLAYWRITE_PROJECT_ID --env $E
   gh secret set OPENSHIP_TOKEN --env $E
   ```

The token expires after 90 days: mint a new one and update `OPENSHIP_TOKEN`.

## Notes

- DNS is not managed here; the name must already resolve to the server.
- CPU and memory limits are not part of the provider. Set them on the service in the dashboard.
- Roll back by reverting the commit: the pipeline builds and deploys the reverted tree.
