#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/../backend"
exec ./mvnw spring-boot:run
