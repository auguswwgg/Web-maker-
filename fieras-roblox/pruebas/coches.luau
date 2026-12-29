local A = require("./arnes")
local fs, serde, roblox = require("@lune/fs"), require("@lune/serde"), require("@lune/roblox")
local M, C = A.pide(A.f.Modelo), A.pide(A.f.Catalogo)
local sal = {}
local function saca(m) local t = {} for _, p in m:GetDescendants() do if p:IsA("BasePart") and p.Transparency < 1 then table.insert(t, { c = { p.CFrame:GetComponents() }, s = { p.Size.X, p.Size.Y, p.Size.Z }, k = p.Color:ToHex(), m = p.Material.Name, t = p.Transparency, f = p.ClassName == "WedgePart" and "w" or p.Shape.Name }) end end return t end
local mx = 0
for _, c in C.Coches do local m = M.coche(c.id, {}, roblox.CFrame.new()) local t = saca(m) mx = math.max(mx, #t) table.insert(sal, { n = c.nombre, p = t }) end
for _, k in C.Orden do local i = C.Items[k] if i.tipo == "techo" then local m = roblox.Instance.new("Model") M.techo(i.id, m, roblox.CFrame.new(), 1) assert(#m:GetChildren() > 0, k) table.insert(sal, { n = i.nombre, p = saca(m) }) end end
table.insert(sal, { n = "Monstruo", p = saca(M.monstruo()) })
for i, p in C.Pase do assert(type(p.premium) == "number" or C.Items[p.premium], "pase " .. i .. tostring(p.premium)) end
local n = {} for _, k in C.Orden do local t = C.Items[k].tipo n[t] = (n[t] or 0) + 1 end
print(#C.Orden, n, "piezas max", mx)
fs.writeFile("/tmp/claude-0/s/161625167829/scratchpad/coches.json", serde.encode("json", sal))
