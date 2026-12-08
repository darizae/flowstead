# Keep the deployed JetStream server version while rebuilding with patched Go.
FROM golang:1.27-alpine@sha256:70bd7ddea8b6cbe5d6943cde279d6b67feb10cc924fb9100d1d8757c1575b280 AS build
WORKDIR /src
ENV CGO_ENABLED=0 GOTOOLCHAIN=local
ADD --checksum=sha256:0eb53a7b71a5a749224a42a117c4889982c9a015c648236d325d0b54c59f53eb https://codeload.github.com/nats-io/nats-server/tar.gz/8460a428cf3b27c8627595d630f1ccad55786d13 /tmp/nats-source.tar.gz
RUN tar -xzf /tmp/nats-source.tar.gz -C /src --strip-components=1 && rm /tmp/nats-source.tar.gz
RUN go get golang.org/x/crypto@v0.60.0 golang.org/x/sys@v0.50.0 && go mod verify && go build -trimpath -o /out/nats-server .
FROM alpine:3.24@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
RUN apk upgrade --no-cache && addgroup -g 10001 natsapp && adduser -D -H -u 10001 -G natsapp natsapp && mkdir -p /data && chown -R 10001:10001 /data
COPY --from=build /out/nats-server /usr/local/bin/nats-server
USER 10001:10001
ENTRYPOINT ["nats-server"]
