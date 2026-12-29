-- Simula un cuerpo rígido con la física del coche
local A = require("./arnes")
local F, C = A.pide(A.f.Fisica), A.pide(A.f.Catalogo)
local r = require("@lune/roblox")
local V3, CF = r.Vector3, r.CFrame
local G = 130
local function sim(spec, mej, suelo, ctrl, seg, vista, ini)
	local size = V3.new(spec.W, spec.H, spec.L)
	local m = size.X * size.Y * size.Z * .9
	local I = V3.new(size.Y ^ 2 + size.Z ^ 2, size.X ^ 2 + size.Z ^ 2, size.X ^ 2 + size.Y ^ 2) * (m / 12)
	local ch = { CFrame = ini or CF.new(0, suelo(0, 0) + 5, 0), AssemblyMass = m, AssemblyLinearVelocity = V3.zero, AssemblyAngularVelocity = V3.zero }
	local function ang(self, j)
		local cf = self.CFrame
		local l = cf:VectorToObjectSpace(j)
		self.AssemblyAngularVelocity += cf:VectorToWorldSpace(V3.new(l.X / I.X, l.Y / I.Y, l.Z / I.Z))
	end
	ch.ApplyImpulse = function(s, j) s.AssemblyLinearVelocity += j / m end
	ch.ApplyAngularImpulse = ang
	ch.ApplyImpulseAtPosition = function(s, j, p) s.AssemblyLinearVelocity += j / m ang(s, (p - s.CFrame.Position):Cross(j)) end
	ch.GetVelocityAtPosition = function(s, p) return s.AssemblyLinearVelocity + s.AssemblyAngularVelocity:Cross(p - s.CFrame.Position) end
	local function rayo(o, d)
		local a = 0
		for i = 1, 24 do
			local p = o + d * (i / 24)
			if p.Y < suelo(p.X, p.Z) then
				local lo, hi = a, i / 24
				for _ = 1, 8 do local q = (lo + hi) / 2 local w = o + d * q if w.Y < suelo(w.X, w.Z) then hi = q else lo = q end end
				local w = o + d * hi
				local e = .3
				local n = V3.new(suelo(w.X - e, w.Z) - suelo(w.X + e, w.Z), 2 * e, suelo(w.X, w.Z - e) - suelo(w.X, w.Z + e)).Unit
				return { Position = w, Normal = n }
			end
			a = i / 24
		end
		return nil
	end
	local c = F.nuevo(ch, spec, mej, G, rayo)
	local dt, t = 1 / 60, 0
	local mx, volc, hist = 0, false, {}
	for k = 1, seg * 60 do
		t = k * dt
		local e = ctrl(t, ch, c)
		local av = F.paso(c, e, dt)
		ch.AssemblyLinearVelocity += V3.new(0, -G * dt, 0)
		-- el chasis choca con el piso
		for _, q in { V3.new(-1, -1, -1), V3.new(1, -1, -1), V3.new(-1, -1, 1), V3.new(1, -1, 1), V3.new(-1, 1, -1), V3.new(1, 1, -1), V3.new(-1, 1, 1), V3.new(1, 1, 1) } do
			local p = ch.CFrame * (size * q / 2)
			local h = suelo(p.X, p.Z) - p.Y
			if h > 0 then local v = ch:GetVelocityAtPosition(p) ch:ApplyImpulseAtPosition(V3.new(-v.X * .02, math.max(0, -v.Y * .25) + h * 1.2, -v.Z * .02) * m * .3, p) end
		end
		local w = ch.AssemblyAngularVelocity
		local cf = ch.CFrame
		local pos = cf.Position + ch.AssemblyLinearVelocity * dt
		local rot = cf - cf.Position
		if w.Magnitude > 1e-4 then rot = CF.fromAxisAngle(w.Unit, w.Magnitude * dt) * rot end
		ch.CFrame = CF.new(pos) * rot
		mx = math.max(mx, av)
		if ch.CFrame.UpVector.Y < .2 then volc = true end
		if vista and k % 60 == 0 then table.insert(hist, ("%.0f/%.1f/%d"):format(av, pos.Y - suelo(pos.X, pos.Z), c.suelo)) end
	end
	return { ch = ch, mx = mx, volc = volc, hist = table.concat(hist, " "), c = c }
end
local plano = function() return 0 end
local ondas = function(x, z) return 3 * math.sin(z / 14) + 2 * math.sin(x / 11 + z / 23) end
local rocas = function(x, z) return 1.1 * math.max(0, math.sin(z / 3) * math.sin(x / 4)) + -z * .22 end
local rampa = function(x, z) return z < -120 and z > -146 and (-120 - z) * .36 or 0 end
local malos = 0
local parte = tonumber(require("@lune/process").args[1] or "0")
for i, s in C.Coches do
	if i % 3 ~= parte then continue end
	local a = sim(s, {}, plano, function() return { gas = 1, giro = 0 } end, 12)
	local g = sim(s, {}, plano, function(t) return { gas = 1, giro = t > 5 and 1 or 0 } end, 10)
	local z = sim(s, {}, plano, function(t) return { gas = 1, giro = t > 4 and math.sin(t * 3) or 0 } end, 12)
	local o = sim(s, {}, ondas, function() return { gas = .8, giro = 0 } end, 10)
	local k = sim(s, {}, rocas, function() return { gas = 1, giro = 0 } end, 10)
	local j = sim(s, {}, rampa, function() return { gas = 1, giro = 0 } end, 8)
	local todo = {} for _, u in C.Mejoras do todo[u[1]] = 8 end
	local n = sim(s, todo, plano, function(t) return { gas = 1, giro = t > 7 and math.sin(t * 3) or 0, nitro = true } end, 12)
	local f = sim(s, {}, plano, function(t, ch) return { gas = t < 6 and 1 or (ch.AssemblyLinearVelocity.Magnitude > 3 and -1 or 0), giro = 0 } end, 8)
	local w = g.ch.AssemblyAngularVelocity.Y
	local bad = (g.volc or z.volc or n.volc or o.volc or j.volc) and "  VUELCA" or ""
	if bad ~= "" then malos += 1 end
	print(("%-10s tope %3.0f  curva r=%3.0f  rocas %4.0f  nitro+todo %3.0f  fren %3.0f%s %s"):format(s.id, a.mx, math.abs(g.ch.AssemblyLinearVelocity.Magnitude / w), -k.ch.CFrame.Z, n.mx, f.ch.AssemblyLinearVelocity.Magnitude, bad, bad ~= "" and ("g%s z%s o%s j%s n%s"):format(tostring(g.volc), tostring(z.volc), tostring(o.volc), tostring(j.volc), tostring(n.volc)) or ""))
end
print("vuelcan", malos)
print(sim(C.Coches[1], {}, plano, function() return { gas = 0, giro = 0 } end, 4, true).hist)
print(sim(C.Coches[1], {}, plano, function() return { gas = 1, giro = 0 } end, 10, true).hist)
