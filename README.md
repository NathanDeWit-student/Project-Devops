to set up these containers you need to make a .env file following the example.env file in the directory.

You need to do the same with a .env file in the API/app directory.

You wil need to make a keypair for the traefik encryption following the next commands:

mkdir -p certs
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout certs/local.key -out certs/local.crt \
  -subj "/CN=*.docker.localhost"
