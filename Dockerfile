# Werewolf Narrator: static site served by nginx (runs as a non-root user).
#
#   docker build -t werewolf-narrator .
#   docker run --rm -p 8080:8080 werewolf-narrator
#   open http://localhost:8080

FROM nginxinc/nginx-unprivileged:1.27-alpine

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf

# Only the files the site needs (see .dockerignore for what is left out).
COPY --chown=nginx:nginx index.html rules.html host.html /usr/share/nginx/html/
COPY --chown=nginx:nginx css/ /usr/share/nginx/html/css/
COPY --chown=nginx:nginx js/ /usr/share/nginx/html/js/
COPY --chown=nginx:nginx audio/ /usr/share/nginx/html/audio/

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
