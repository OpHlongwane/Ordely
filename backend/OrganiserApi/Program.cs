using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient(); // lets us call Gemini
var app = builder.Build();

app.UseDefaultFiles(); // these two serve the React files when we host
app.UseStaticFiles();

// TEST 1: is the server running?
app.MapGet("/api/health", () => "OK");

// TEST 2: notes -> summary and tasks
app.MapPost("/api/extract", async (NotesRequest req, IConfiguration config, IHttpClientFactory factory) =>
{
    if (string.IsNullOrWhiteSpace(req.Notes) || req.Notes.Length > 5000)
        return Results.BadRequest("Send between 1 and 5000 characters.");

    var prompt = $$"""
        Today is {{DateTime.Now:dddd yyyy-MM-dd}}. Read the notes and return JSON shaped like:
        {"summary": "", "tasks": [{"title": "", "owner": null, "due": null, "time": null, "hours": null, "priority": "medium"}]}
        owner: the person's name, "Me" if the writer must do it, or null if unclear.
        due: yyyy-MM-dd, or null. hours: a number, or null. Never guess an owner, date or hours.
        A day name such as "Wednesday" means the next one after today. Never give a past date unless the notes clearly say it has passed.
        time: HH:mm (24-hour) only if the notes give a time, or null.
        priority: always medium, the user chooses it.
        tasks: only real actions someone still has to do. If there are none, return an empty list.
        Notes: {{req.Notes}}
        """;

    return await AskGemini(prompt, config, factory);
});

// TEST 3: project name -> checklist
app.MapPost("/api/breakdown", async (ProjectRequest req, IConfiguration config, IHttpClientFactory factory) =>
{
    if (string.IsNullOrWhiteSpace(req.Name) || req.Name.Length > 200)
        return Results.BadRequest("Send a project name under 200 characters.");
    if (req.Details?.Length > 5000 || req.Pdf?.Length > 5_500_000) // about a 4 MB PDF
        return Results.BadRequest("The details or PDF are too big.");

    var prompt = $$"""
        A student has this project: {{req.Name}}. Deadline: {{req.Deadline}}.
        Their role or extra details: {{req.Details}}
        If a PDF is attached, it is the assignment brief. Base the steps on its actual requirements.
        If they give a role, include only the steps for that role.
        Break it into 3 to 8 small, specific steps, in order. Return JSON shaped like:
        {"steps": [{"title": "", "hours": 1}]}
        """;

    return await AskGemini(prompt, config, factory, req.Pdf);
});

app.Run();

// Sends a prompt to Gemini and returns its JSON reply
static async Task<IResult> AskGemini(string prompt, IConfiguration config, IHttpClientFactory factory, string? pdf = null)
{
    if (string.IsNullOrEmpty(config["Gemini:Key"]))
        return Results.Problem("No Gemini key. Set it with dotnet user-secrets.");

    var parts = new List<object> { new { text = prompt } };
    if (!string.IsNullOrEmpty(pdf)) // attach the PDF for Gemini to read
        parts.Add(new { inline_data = new { mime_type = "application/pdf", data = pdf } });

    var client = factory.CreateClient();
    client.Timeout = TimeSpan.FromSeconds(20); // don't wait forever on a busy model

    // Try each model in turn until one answers
    string[] models = [config["Gemini:Model"] ?? "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"]; // fastest first
    foreach (var model in models.Distinct())
    {
        try
        {
            var request = new HttpRequestMessage(HttpMethod.Post,
                $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent");
            request.Headers.Add("x-goog-api-key", config["Gemini:Key"]); // key stays on the server
            request.Content = JsonContent.Create(new
            {
                contents = new[] { new { parts } },
                generationConfig = new { responseMimeType = "application/json" }
            });

            var response = await client.SendAsync(request);
            if (!response.IsSuccessStatusCode)
            {
                // The real reason shows in your terminal
                Console.WriteLine($"{model} failed: {(int)response.StatusCode} {await response.Content.ReadAsStringAsync()}");
                continue; // try the next model
            }

            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            var json = body.GetProperty("candidates")[0].GetProperty("content")
                           .GetProperty("parts")[0].GetProperty("text").GetString();
            Console.WriteLine($"Answered by {model}");
            return Results.Content(json!, "application/json");
        }
        catch (Exception ex) // too slow, no internet or an unexpected reply
        {
            Console.WriteLine($"{model} failed: {ex.Message}");
        }
    }
    return Results.Problem("The AI is busy right now. Please try again in a minute.");
}

// The data React sends us
record NotesRequest(string Notes);
record ProjectRequest(string Name, string Deadline, string? Details, string? Pdf);
