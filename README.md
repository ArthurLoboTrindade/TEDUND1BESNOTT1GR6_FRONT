# SCMAF — Front-end

Sistema de Controle e Monitoramento de Areas Florestais.
Angular 17+ servido por Nginx, que tambem faz proxy reverso para o back-end.

## Antes de tudo: clone os dois repositorios lado a lado

O `docker-compose.yml` vive no repositorio do back-end e constroi a imagem
deste projeto a partir da pasta irma. Os nomes precisam ser exatamente estes:

```
~/projetos/scmaf/
├── TEDUND1BESNOTT1GR6_BACK/      <- docker compose up roda aqui
└── TEDUND1BESNOTT1GR6_FRONT/
```

## Subir o ambiente completo

Pelo repositorio do back-end:

```bash
cd ../TEDUND1BESNOTT1GR6_BACK
docker compose up -d
```

## Desenvolvimento com recarga automatica

```bash
npm install
npm start          # ou: ng serve --proxy-config proxy.conf.json
```

O `proxy.conf.json` encaminha `/api` para `http://localhost:8080`, reproduzindo
localmente o que o Nginx faz em producao. Por isso **o codigo sempre chama
`/api/...` em caminho relativo**, nunca uma URL absoluta: assim o mesmo codigo
funciona nos dois ambientes e nao existe CORS.

Em `angular.json`, dentro de `serve.options`:

```json
"proxyConfig": "proxy.conf.json"
```
