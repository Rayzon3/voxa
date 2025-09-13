# Elixir + Erlang + build tools
FROM elixir:1.16-alpine

# Install OS deps (build-base for NIFs if you add any libs later)
RUN apk add --no-cache build-base git

# App dir
WORKDIR /app

# Install hex & rebar (non-interactive)
RUN mix local.hex --force && mix local.rebar --force

# Copy only mix.exs (since mix.lock might not exist yet)
COPY mix.exs ./

# Fetch deps (will create mix.lock inside the container)
RUN mix deps.get || true

# Copy the rest of the code
COPY lib ./lib

# Expose HTTP WS port
EXPOSE 4000

# Run the Plug/Bandit app
CMD ["mix", "run", "--no-halt"]
