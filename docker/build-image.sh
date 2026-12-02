#!/bin/sh
# Usage: build-image.sh <api|web> [version]
# Builds one image and pushes it to the GitLab registry and Docker Hub. Without a version it is an edge build.
# Runs in GitLab CI: CI_REGISTRY_IMAGE and CI_COMMIT_SHORT_SHA come from the pipeline.
set -eu

name="$1"
version="${2:-}"

dockerfile="docker/$name/Dockerfile"

: "${CI_REGISTRY_IMAGE:?CI_REGISTRY_IMAGE is not set; this script only runs in GitLab CI}"

repos="$CI_REGISTRY_IMAGE/openstore-$name docker.io/openstoreio/openstore-$name"

if [ -n "$version" ]; then
  release="${version%%-*}"
  tags="$version ${release%.*}"
  if [ "$version" = "$release" ]; then
    tags="$tags latest"
  fi

  build_version="$version"
else
  : "${CI_COMMIT_SHORT_SHA:?CI_COMMIT_SHORT_SHA is not set; this script only runs in GitLab CI}"
  tags="edge sha-$CI_COMMIT_SHORT_SHA"
  build_version="edge-$CI_COMMIT_SHORT_SHA"
fi

tag_args=""
for repo in $repos; do
  for tag in $tags; do
    tag_args="$tag_args -t $repo:$tag"
  done
done

docker build -f "$dockerfile" --build-arg "VERSION=$build_version" $tag_args .

for repo in $repos; do
  for tag in $tags; do
    docker push "$repo:$tag"
  done
done
