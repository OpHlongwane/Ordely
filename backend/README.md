Create the API here: dotnet new webapi -n OrganiserApi
POST /api/extract   { notes } -> { summary, tasks: [{ title, owner, due, hours, priority }] }
POST /api/breakdown { name, deadline } -> { steps: [{ title, hours }] }
