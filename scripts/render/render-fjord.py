"""
Renders the Nordvik Fjord pictures for the configurator from the 3D model.

The model (a CGTrader purchase) is not in the repository: its licence lets us
publish renders, not the model itself. Put "Volvo S90.blend" and the textures/
folder in the project root, then run:

    blender -b "Volvo S90.blend" --python scripts/render/render-fjord.py -- [--preview] [--only name,name]

Every picture has the same size and camera, so the layers line up:

- exterior.webp     the default car with its ground shadow (base picture, car list)
- colour-*.webp     the whole car in one paint colour, no shadow (drawn on the base)
- wheels-*.webp     only the wheels; the rest of the car is cut out (holdout)
- interior.webp     the cabin with the default seats
- interior-*.webp   only the seats; the rest of the cabin is cut out
- home-banner.webp  the dark picture at the top of the home page (public/), only made
                    with `--only home-banner`, because it needs its own light and floor

Logos and badges of the real car are hidden, so it reads as the fictional brand.
"""

import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TEXTURES = os.path.join(ROOT, "textures")

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
PREVIEW = "--preview" in argv
# Test renders go to render/ (ignored by git), the real ones into public/.
OUT = os.path.join(ROOT, "render") if PREVIEW else os.path.join(ROOT, "public", "cars", "nordvik", "fjord")
ONLY = set(argv[argv.index("--only") + 1].split(",")) if "--only" in argv else None

WIDTH, HEIGHT = (800, 320) if PREVIEW else (1600, 640)
SAMPLES = 48 if PREVIEW else 160
OUTSIDE_EXPOSURE = -0.45
INSIDE_EXPOSURE = 0.35

# Parts that carry the real brand's name or logo.
LOGOS = [
    "Emblem Front",
    "Emblem Grille",
    "Rim Emblem FL",
    "Rim Emblem FR",
    "Rim Emblem RL",
    "Rim Emblem RR",
    "SteeringWheel Emblem",
    "Lettering Rear",
    "Lettering Rear 2",
    "Logo Headlight",
]

WHEEL_PARTS = [
    o + " " + c
    for o in ["Rim", "Tire", "Wheelhub", "Brake Disc", "Caliper", "Rim Bolt"]
    for c in ["FL", "FR", "RL", "RR"]
] + ["Rim Bolts RR"]

SEAT_PARTS = ["Driver Seat", "Passenger Seat", "Rear Seats", "SeatBelts Rear"]

# Paint: hex from the seed data, how the paint is made, and an exposure change so
# light paints keep their shape instead of turning flat white.
PAINTS = {
    "arctic-white": ("#EDEDE8", "solid", -0.9),
    "graphite-grey": ("#4A4F55", "metallic", 0.0),
    "fjord-green": ("#2F5D50", "metallic", 0.0),
    "midnight-blue": ("#1C2A4A", "metallic", 0.0),
    "desert-sand": ("#CDBB97", "matte", -0.5),
}

# Rim finishes: (tint multiplied with the rim texture, roughness or None to keep the texture).
RIMS = {
    "silver": ((1.0, 1.0, 1.0), None),
    "graphite": ((0.16, 0.17, 0.18), None),
    "gloss-black": ((0.02, 0.02, 0.02), 0.18),
}

# Seat colours: the file names of the seat textures. The model's "Blue" seats are
# black with a small blue label, so they are left out.
SEATS = {
    "charcoal": ("black", "Black"),
    "caramel": ("Brown", "Brown"),
    "ivory": ("Tan", "Tan"),
}

scene = bpy.context.scene
objects = bpy.data.objects


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(value):
    value = value.lstrip("#")
    return tuple(srgb_to_linear(int(value[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1.0,)


# ---------- Scene ----------


def setup_render():
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            for device in prefs.devices:
                device.use = device.type == backend
            scene.cycles.device = "GPU"
            break
        except TypeError:
            continue
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 12
    scene.cycles.transparent_max_bounces = 16
    scene.render.resolution_x = WIDTH
    scene.render.resolution_y = HEIGHT
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    settings = scene.render.image_settings
    settings.file_format = "WEBP"
    settings.color_mode = "RGBA"
    settings.quality = 82


def setup_world():
    world = bpy.data.worlds.new("Studio")
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    nodes.clear()
    coord = nodes.new("ShaderNodeTexCoord")
    gradient = nodes.new("ShaderNodeTexGradient")
    gradient.gradient_type = "LINEAR"
    mapping = nodes.new("ShaderNodeMapping")
    # Gradient along Z: dark floor, light sky, so the paint gets a horizon line.
    mapping.inputs["Rotation"].default_value = (0, -math.pi / 2, 0)
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.48
    ramp.color_ramp.elements[0].color = (0.05, 0.05, 0.055, 1)
    ramp.color_ramp.elements[1].position = 0.56
    ramp.color_ramp.elements[1].color = (0.9, 0.92, 0.95, 1)
    background = nodes.new("ShaderNodeBackground")
    background.inputs["Strength"].default_value = 0.8
    output = nodes.new("ShaderNodeOutputWorld")
    links.new(coord.outputs["Generated"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], gradient.inputs["Vector"])
    links.new(gradient.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], background.inputs["Color"])
    links.new(background.outputs["Background"], output.inputs["Surface"])
    scene.world = world


def area_light(name, location, target, size, power, camera_visible=False):
    light = bpy.data.lights.new(name, "AREA")
    light.shape = "RECTANGLE"
    light.size, light.size_y = size
    light.energy = power
    obj = objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    obj.visible_camera = camera_visible
    return obj


def setup_lights():
    # Large soft box above the car, two side strips and a fill from the camera side.
    area_light("Key", (0, 0, 6), (0, 0, 0), (4, 8), 2200)
    area_light("Strip left", (5, -1, 2.5), (0, 0, 0.6), (0.8, 7), 900)
    area_light("Strip right", (-5, 1, 2.5), (0, 0, 0.6), (0.8, 7), 500)
    area_light("Front fill", (3, -7, 1.6), (0, 0, 0.6), (3, 1.5), 500)
    # Soft light inside the cabin, for the interior pictures.
    area_light("Cabin", (0, 0.1, 1.3), (0, 0.1, 0), (1.0, 1.8), 25)


def setup_ground():
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, ground_height()))
    ground = bpy.context.active_object
    ground.name = "Ground"
    ground.is_shadow_catcher = True
    return ground


def ground_height():
    tire = objects["Tire FL"]
    return min((tire.matrix_world @ Vector(c)).z for c in tire.bound_box)


def camera(name, location, target, lens):
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = lens
    cam_data.sensor_width = 36
    cam = objects.new(name, cam_data)
    scene.collection.objects.link(cam)
    cam.location = location
    direction = Vector(target) - Vector(location)
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return cam


# ---------- Materials ----------


def set_paint(name):
    hex_value, kind, _ = PAINTS[name]
    bsdf = bpy.data.materials["Car Paint"].node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hex_to_linear(hex_value)
    metallic, roughness, coat = {
        "solid": (0.0, 0.25, 1.0),
        "metallic": (0.75, 0.32, 1.0),
        "matte": (0.0, 0.6, 0.0),
    }[kind]
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Coat Weight"].default_value = coat


def prepare_rims():
    """Puts a multiply node between the rim texture and the shader, for the finishes."""
    tree = bpy.data.materials["Rims.001"].node_tree
    bsdf = tree.nodes["Principled BSDF"]
    texture = tree.nodes["Image Texture"]
    mix = tree.nodes.new("ShaderNodeMix")
    mix.name = "Finish"
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    tree.links.new(texture.outputs["Color"], mix.inputs[6])
    tree.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    roughness = tree.nodes["Image Texture.002"]
    return tree, mix, roughness


def set_rims(name, rims):
    tree, mix, roughness_texture = rims
    tint, roughness = RIMS[name]
    mix.inputs[7].default_value = (*tint, 1.0)
    bsdf = tree.nodes["Principled BSDF"]
    for link in list(bsdf.inputs["Roughness"].links):
        tree.links.remove(link)
    if roughness is None:
        tree.links.new(roughness_texture.outputs["Color"], bsdf.inputs["Roughness"])
    else:
        bsdf.inputs["Roughness"].default_value = roughness


def seat_image(path):
    return bpy.data.images.load(path, check_existing=True)


def set_seats(name):
    front_name, rear_name = SEATS[name]
    front = bpy.data.materials["Front Seat"].node_tree
    front_texture = next(
        n
        for n in front.nodes
        if n.type == "TEX_IMAGE" and n.image and n.image.name == f"Front_Seat_Base_Color {front_name}.png"
    )
    front.links.new(front_texture.outputs["Color"], front.nodes["Principled BSDF"].inputs["Base Color"])

    rear = bpy.data.materials["Rear Seats"].node_tree
    rear_texture = rear.nodes["Image Texture"]
    rear_texture.image = seat_image(
        os.path.join(TEXTURES, "Interior", "Seats", "Rear", f"Rear Seats_Base_Color {rear_name}.png")
    )


# ---------- Rendering ----------


def only_show(parts):
    """Cuts every object except `parts` out of the picture (holdout); `None` shows all."""
    for obj in objects:
        if obj.type == "MESH" and obj.name != "Ground":
            obj.is_holdout = parts is not None and obj.name not in parts


def render(name, cam, folder=OUT, exposure=0.0):
    if ONLY and name not in ONLY:
        return
    scene.camera = cam
    scene.view_settings.exposure = exposure
    scene.render.filepath = os.path.join(folder, name + ".webp")
    print("Rendering", scene.render.filepath, flush=True)
    bpy.ops.render.render(write_still=True)


def render_banner():
    """The nose of the car coming out of the dark, with room for the headline on the left."""
    scene.render.film_transparent = False
    scene.render.resolution_x, scene.render.resolution_y = (1200, 600) if PREVIEW else (3840, 1920)
    # Fills the whole screen, so it needs more than the car pictures.
    scene.cycles.samples = SAMPLES * 2
    scene.render.image_settings.quality = 95
    scene.render.image_settings.color_mode = "RGB"

    world = bpy.data.worlds.new("Black")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)
    scene.world = world
    for obj in objects:
        if obj.type == "LIGHT":
            obj.hide_render = True

    ground = setup_ground()
    ground.is_shadow_catcher = False
    floor = bpy.data.materials.new("Floor")
    floor.use_nodes = True
    bsdf = floor.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.03, 0.032, 0.038, 1)
    bsdf.inputs["Roughness"].default_value = 0.3
    ground.data.materials.append(floor)

    # Black windows, so the light cabin doesn't draw attention.
    glass = bpy.data.materials.new("Dark glass")
    glass.use_nodes = True
    bsdf = glass.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.002, 0.002, 0.003, 1)
    bsdf.inputs["Roughness"].default_value = 0.04
    for obj in objects:
        for slot in obj.material_slots:
            if slot.material and slot.material.name == "Glass":
                slot.material = glass

    # Thin strips that only light the car, and a glow that only lights the floor.
    car = bpy.data.collections.new("Car only")
    for obj in objects:
        if obj.type == "MESH" and obj != ground:
            car.objects.link(obj)
    for light in (
        area_light("Top strip", (0.2, 0, 3.2), (0, 0, 0), (0.25, 7), 260),
        area_light("Back rim", (-4, 3, 1.6), (0, 0, 0.8), (0.25, 6), 300),
        area_light("Side strip", (4.5, 1.5, 1.5), (0, 0, 0.7), (0.12, 6), 60),
        area_light("Front line", (2.2, -6.5, 2.4), (0.3, -2.2, 0.6), (3.5, 0.12), 70),
    ):
        light.light_linking.receiver_collection = car
    floor_only = bpy.data.collections.new("Floor only")
    floor_only.objects.link(ground)
    glow = area_light("Floor glow", (0.8, -2.6, 3), (0.8, -2.6, 0), (2.5, 3), 160)
    glow.light_linking.receiver_collection = floor_only
    glow.visible_glossy = False

    set_paint("midnight-blue")
    set_rims("gloss-black", prepare_rims())
    close = camera("Banner", (4.3, -4.6, 0.7), (0.5, -3.0, 0.85), 50)
    render("home-banner", close, OUT if PREVIEW else os.path.join(ROOT, "public"), 0.3)


def main():
    for name in LOGOS:
        objects[name].hide_render = True

    setup_render()
    if ONLY == {"home-banner"}:
        render_banner()
        return
    setup_world()
    setup_lights()
    ground = setup_ground()
    rims = prepare_rims()
    layers = os.path.join(OUT, "layers")
    os.makedirs(layers, exist_ok=True)

    outside = camera("Outside", (6.3, -8.2, 1.35), (0.05, -0.15, 0.62), 62)
    inside = camera("Inside", (0.0, 1.05, 1.12), (0.05, -1.2, 0.86), 15)

    defaults = ("arctic-white", "silver", "charcoal")
    set_paint(defaults[0])
    set_rims(defaults[1], rims)
    set_seats(defaults[2])

    # Outside: base picture with the shadow, then the layers without it.
    render("exterior", outside, exposure=OUTSIDE_EXPOSURE + PAINTS[defaults[0]][2])
    ground.hide_render = True
    for paint in PAINTS:
        set_paint(paint)
        render(f"colour-{paint}", outside, layers, OUTSIDE_EXPOSURE + PAINTS[paint][2])
    set_paint(defaults[0])

    only_show(set(WHEEL_PARTS))
    for finish in RIMS:
        set_rims(finish, rims)
        render(f"wheels-{finish}", outside, layers, OUTSIDE_EXPOSURE)
    set_rims(defaults[1], rims)

    # Inside. The studio lights still light the cabin, but don't show through the
    # windows or in reflections.
    for obj in objects:
        if obj.type == "LIGHT" and obj.name != "Cabin":
            obj.visible_transmission = False
            obj.visible_glossy = False
    only_show(None)
    render("interior", inside, exposure=INSIDE_EXPOSURE)
    only_show(set(SEAT_PARTS))
    for seat in SEATS:
        set_seats(seat)
        render(f"interior-{seat}", inside, layers, INSIDE_EXPOSURE)


main()
